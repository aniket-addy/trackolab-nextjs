import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { requireAuth } from "@/server/auth/permissions";
import { logActivity } from "@/server/services/audit";
import { RESOURCE_MAP } from "@/server/api/resources";
import { invalidatePublicCache } from "@/server/queries/publicData";

export async function GET(
  _req: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await context.params;
  const cfg = RESOURCE_MAP[resource];
  if (!cfg) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });

  const auth = await requireAuth(cfg.read);
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const item = await cfg.model.findById(id).lean();
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await context.params;
  const cfg = RESOURCE_MAP[resource];
  if (!cfg) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });

  const auth = await requireAuth(cfg.write);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    await connectDB();
    const updated = await cfg.model.findByIdAndUpdate(id, body, { new: true, runValidators: true });
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    invalidatePublicCache();
    await logActivity({
      session: auth.session,
      action: "UPDATE",
      module: resource,
      targetId: id,
      details: body.title || body.name || "",
    });
    return NextResponse.json({ item: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Update failed" }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await context.params;
  const cfg = RESOURCE_MAP[resource];
  if (!cfg) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });

  const auth = await requireAuth(cfg.write);
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const deleted = await cfg.model.findByIdAndDelete(id);
    if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
    invalidatePublicCache();
    await logActivity({
      session: auth.session,
      action: "DELETE",
      module: resource,
      targetId: id,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Delete failed" }, { status: 400 });
  }
}
