import { NextResponse } from "next/server";
import { Model } from "mongoose";
import { connectDB } from "@/server/db/connect";
import { Permission, requireAuth } from "@/server/auth/permissions";
import { logActivity } from "@/server/services/audit";
import { escapeRegex } from "@/server/security/crypto";

export function createCollectionHandlers(options: {
  model: Model<any>;
  moduleName: string;
  readPermission: Permission;
  writePermission: Permission;
  searchFields?: string[];
  defaultSort?: Record<string, 1 | -1>;
  populate?: string[];
}) {
  const {
    model,
    moduleName,
    readPermission,
    writePermission,
    searchFields = ["title", "name", "slug"],
    defaultSort = { order: 1, createdAt: -1 },
    populate = [],
  } = options;

  async function GET(req: Request) {
    const auth = await requireAuth(readPermission);
    if (auth.error) return auth.error;

    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const q = searchParams.get("q")?.trim();
      const status = searchParams.get("status")?.trim();
      const limit = Math.min(200, Math.max(1, Number(searchParams.get("limit") || 100)));
      const page = Math.max(1, Number(searchParams.get("page") || 1));

      const filter: Record<string, any> = {};
      if (status) filter.status = status;
      if (q && searchFields.length > 0) {
        const rx = escapeRegex(q);
        filter.$or = searchFields.map((f) => ({ [f]: { $regex: rx, $options: "i" } }));
      }

      let query = model
        .find(filter)
        .sort(defaultSort)
        .skip((page - 1) * limit)
        .limit(limit);

      for (const p of populate) {
        query = query.populate(p);
      }

      const [items, total] = await Promise.all([query.lean(), model.countDocuments(filter)]);
      return NextResponse.json({ items, total, page, limit });
    } catch (err) {
      console.error(`${moduleName} GET error:`, err);
      return NextResponse.json({ error: `Failed to load ${moduleName}` }, { status: 500 });
    }
  }

  async function POST(req: Request) {
    const auth = await requireAuth(writePermission);
    if (auth.error) return auth.error;

    try {
      const body = await req.json();
      await connectDB();
      const created = await model.create(body);
      await logActivity({
        session: auth.session,
        action: "CREATE",
        module: moduleName,
        targetId: String(created._id),
        details: `Created ${moduleName} record`,
      });
      return NextResponse.json({ item: created }, { status: 201 });
    } catch (err: any) {
      if (err?.code === 11000) {
        return NextResponse.json(
          { error: "A record with this unique identifier (slug/email) already exists." },
          { status: 409 }
        );
      }
      console.error(`${moduleName} POST error:`, err);
      return NextResponse.json(
        { error: err?.message || `Failed to create ${moduleName}` },
        { status: 400 }
      );
    }
  }

  return { GET, POST };
}

export function createItemHandlers(options: {
  model: Model<any>;
  moduleName: string;
  readPermission: Permission;
  writePermission: Permission;
}) {
  const { model, moduleName, readPermission, writePermission } = options;

  async function GET(
    _req: Request,
    context: { params: Promise<{ id: string }> }
  ) {
    const auth = await requireAuth(readPermission);
    if (auth.error) return auth.error;

    try {
      const { id } = await context.params;
      await connectDB();
      const item = await model.findById(id).lean();
      if (!item) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      return NextResponse.json({ item });
    } catch {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }
  }

  async function PUT(
    req: Request,
    context: { params: Promise<{ id: string }> }
  ) {
    const auth = await requireAuth(writePermission);
    if (auth.error) return auth.error;

    try {
      const { id } = await context.params;
      const body = await req.json();
      await connectDB();
      const updated = await model.findByIdAndUpdate(id, body, { new: true, runValidators: true });
      if (!updated) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      await logActivity({
        session: auth.session,
        action: "UPDATE",
        module: moduleName,
        targetId: id,
        details: `Updated ${moduleName} record`,
      });
      return NextResponse.json({ item: updated });
    } catch (err: any) {
      return NextResponse.json(
        { error: err?.message || `Failed to update ${moduleName}` },
        { status: 400 }
      );
    }
  }

  async function DELETE(
    _req: Request,
    context: { params: Promise<{ id: string }> }
  ) {
    const auth = await requireAuth(writePermission);
    if (auth.error) return auth.error;

    try {
      const { id } = await context.params;
      await connectDB();
      const deleted = await model.findByIdAndDelete(id);
      if (!deleted) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      await logActivity({
        session: auth.session,
        action: "DELETE",
        module: moduleName,
        targetId: id,
        details: `Deleted ${moduleName} record`,
      });
      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json({ error: `Failed to delete ${moduleName}` }, { status: 400 });
    }
  }

  return { GET, PUT, DELETE };
}
