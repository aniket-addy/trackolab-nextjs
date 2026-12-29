import { NextResponse } from "next/server";
import { clearSessionCookie, getSession } from "@/server/auth/session";
import { logActivity } from "@/server/services/audit";
import { isMongoConfigured, connectDB } from "@/server/db/connect";

export async function POST() {
  const session = await getSession();
  if (session && isMongoConfigured()) {
    try {
      await connectDB();
      await logActivity({
        session,
        action: "LOGOUT",
        module: "auth",
        category: "auth",
      });
    } catch {
      // ignore audit failure on logout
    }
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
