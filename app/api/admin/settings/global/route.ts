import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { GlobalSettings } from "@/server/db/models";
import { requireAuth } from "@/server/auth/permissions";
import { logActivity } from "@/server/services/audit";

export async function GET() {
  const auth = await requireAuth("settings:read");
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const settings = await GlobalSettings.findOneAndUpdate(
      { key: "default" },
      { $setOnInsert: { key: "default" } },
      { upsert: true, new: true }
    ).lean();
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Failed to load global settings" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const auth = await requireAuth("settings:write");
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    await connectDB();
    const settings = await GlobalSettings.findOneAndUpdate(
      { key: "default" },
      { $set: { ...body, key: "default" } },
      { upsert: true, new: true }
    ).lean();
    await logActivity({
      session: auth.session,
      action: "UPDATE_GLOBAL_SETTINGS",
      module: "settings",
      category: "settings",
    });
    return NextResponse.json({ settings });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to save settings" }, { status: 400 });
  }
}
