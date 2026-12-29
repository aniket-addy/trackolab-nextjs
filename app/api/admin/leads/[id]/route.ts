import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { Lead, LeadActivity } from "@/server/db/models";
import { requireAuth } from "@/server/auth/permissions";
import { leadUpdateSchema } from "@/server/validation/schemas";
import { logActivity } from "@/server/services/audit";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth("leads:read");
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await connectDB();
    const [lead, activities] = await Promise.all([
      Lead.findById(id).populate("assignedTo", "name email").lean(),
      LeadActivity.find({ leadId: id }).sort({ createdAt: -1 }).lean(),
    ]);
    if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    return NextResponse.json({ lead, activities });
  } catch {
    return NextResponse.json({ error: "Invalid lead ID" }, { status: 400 });
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth("leads:write");
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = leadUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Lead.findById(id);
    if (!existing) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

    const { comment, activityType, followUpDate, ...rest } = parsed.data;
    const prevStatus = existing.status;

    Object.assign(existing, rest);
    if (followUpDate !== undefined) {
      existing.followUpDate = followUpDate ? new Date(followUpDate) : undefined;
    }
    await existing.save();

    if (rest.status && rest.status !== prevStatus) {
      await LeadActivity.create({
        leadId: existing._id,
        userId: auth.session.userId,
        userName: auth.session.name,
        type: "status_change",
        content: `Status changed from ${prevStatus} to ${rest.status}`,
      });
    }

    if (comment && comment.trim()) {
      await LeadActivity.create({
        leadId: existing._id,
        userId: auth.session.userId,
        userName: auth.session.name,
        type: activityType || "note",
        content: comment.trim(),
      });
    }

    await logActivity({
      session: auth.session,
      action: "UPDATE_LEAD",
      module: "leads",
      targetId: id,
      details: `Updated lead ${existing.email}`,
      category: "lead",
    });

    return NextResponse.json({ lead: existing });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to update lead" }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth("leads:delete");
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await connectDB();
    await Promise.all([Lead.findByIdAndDelete(id), LeadActivity.deleteMany({ leadId: id })]);
    await logActivity({
      session: auth.session,
      action: "DELETE_LEAD",
      module: "leads",
      targetId: id,
      category: "lead",
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete lead" }, { status: 400 });
  }
}
