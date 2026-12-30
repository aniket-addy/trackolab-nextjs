import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { PageSection } from "@/server/db/models";
import { requireAuth } from "@/server/auth/permissions";
import { logActivity } from "@/server/services/audit";
import { invalidatePublicCache } from "@/server/queries/publicData";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth("pages:read");
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await connectDB();
    const sections = await PageSection.find({ pageId: id }).sort({ order: 1 }).lean();
    return NextResponse.json({ sections });
  } catch {
    return NextResponse.json({ error: "Failed to load sections" }, { status: 400 });
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth("pages:write");
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const sections: any[] = Array.isArray(body.sections) ? body.sections : [];
    await connectDB();

    // Update each section's order, content, visibility, colors
    const keptIds: string[] = [];
    for (let i = 0; i < sections.length; i++) {
      const s = { ...sections[i], pageId: id, order: i + 1 };
      if (s._id && String(s._id).length === 24) {
        const updated = await PageSection.findByIdAndUpdate(s._id, s, { new: true });
        if (updated) keptIds.push(String(updated._id));
      } else {
        delete s._id;
        const created = await PageSection.create(s);
        keptIds.push(String(created._id));
      }
    }

    await PageSection.deleteMany({ pageId: id, _id: { $nin: keptIds } });
    const saved = await PageSection.find({ pageId: id }).sort({ order: 1 }).lean();
    invalidatePublicCache();

    await logActivity({
      session: auth.session,
      action: "UPDATE_PAGE_SECTIONS",
      module: "page-builder",
      targetId: id,
      details: `Saved ${saved.length} sections`,
    });

    return NextResponse.json({ sections: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to save sections" }, { status: 400 });
  }
}
