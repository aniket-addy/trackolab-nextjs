import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { Integrations } from "@/server/db/models";
import { requireAuth } from "@/server/auth/permissions";
import { logActivity } from "@/server/services/audit";

export async function GET() {
  const auth = await requireAuth("seo:read");
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const integrations = await Integrations.findOneAndUpdate(
      { key: "default" },
      { $setOnInsert: { key: "default" } },
      { upsert: true, new: true }
    ).lean();
    return NextResponse.json({ integrations });
  } catch {
    return NextResponse.json({ error: "Failed to load integrations" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const auth = await requireAuth("seo:write");
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    await connectDB();
    const integrations = await Integrations.findOneAndUpdate(
      { key: "default" },
      { $set: { ...body, key: "default" } },
      { upsert: true, new: true }
    ).lean();
    await logActivity({
      session: auth.session,
      action: "UPDATE_INTEGRATIONS",
      module: "integrations",
      category: "settings",
    });
    return NextResponse.json({ integrations });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to save integrations" }, { status: 400 });
  }
}
