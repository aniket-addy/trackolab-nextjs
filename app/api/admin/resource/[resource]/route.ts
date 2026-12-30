import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { requireAuth } from "@/server/auth/permissions";
import { logActivity } from "@/server/services/audit";
import { escapeRegex } from "@/server/security/crypto";
import { RESOURCE_MAP } from "@/server/api/resources";
import { invalidatePublicCache } from "@/server/queries/publicData";

export async function GET(
  req: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const cfg = RESOURCE_MAP[resource];
  if (!cfg) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  const auth = await requireAuth(cfg.read);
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
    if (q && cfg.searchFields?.length) {
      const rx = escapeRegex(q);
      filter.$or = cfg.searchFields.map((f) => ({ [f]: { $regex: rx, $options: "i" } }));
    }

    let query = cfg.model
      .find(filter)
      .sort(cfg.defaultSort || { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    for (const p of cfg.populate || []) {
      query = query.populate(p);
    }

    const [items, total] = await Promise.all([query.lean(), cfg.model.countDocuments(filter)]);
    return NextResponse.json({ items, total, page, limit });
  } catch (err) {
    console.error(`Resource ${resource} GET error:`, err);
    return NextResponse.json({ error: `Failed to fetch ${resource}` }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const cfg = RESOURCE_MAP[resource];
  if (!cfg) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }
  if (resource === "logs") {
    return NextResponse.json({ error: "Logs are append-only" }, { status: 405 });
  }

  const auth = await requireAuth(cfg.write);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    await connectDB();

    if (resource === "menus" && body.location) {
      const updated = await cfg.model.findOneAndUpdate(
        { location: body.location },
        body,
        { upsert: true, new: true }
      );
      invalidatePublicCache();
      await logActivity({
        session: auth.session,
        action: "UPSERT_MENU",
        module: resource,
        targetId: String(updated._id),
      });
      return NextResponse.json({ item: updated }, { status: 200 });
    }

    const created = await cfg.model.create(body);
    invalidatePublicCache();
    await logActivity({
      session: auth.session,
      action: "CREATE",
      module: resource,
      targetId: String(created._id),
      details: body.title || body.name || body.question || "",
    });
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err: any) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: "A record with this unique slug/name already exists." },
        { status: 409 }
      );
    }
    console.error(`Resource ${resource} POST error:`, err);
    return NextResponse.json(
      { error: err?.message || `Failed to create ${resource}` },
      { status: 400 }
    );
  }
}
