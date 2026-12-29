import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { EmailSettings } from "@/server/db/models";
import { requireAuth } from "@/server/auth/permissions";
import { encryptSecret, maskSecret } from "@/server/security/crypto";
import { sendEmail } from "@/server/services/email";
import { logActivity } from "@/server/services/audit";

export async function GET() {
  const auth = await requireAuth("email:read");
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const doc = await EmailSettings.findOneAndUpdate(
      { key: "default" },
      { $setOnInsert: { key: "default" } },
      { upsert: true, new: true }
    ).lean<any>();

    return NextResponse.json({
      settings: {
        ...doc,
        smtpPasswordEncrypted: undefined,
        hasPassword: Boolean(doc?.smtpPasswordEncrypted),
        smtpPasswordMasked: doc?.smtpPasswordEncrypted ? maskSecret(doc.smtpPasswordEncrypted) : "",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to load email settings" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const auth = await requireAuth("email:write");
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    await connectDB();

    const update: Record<string, any> = {
      key: "default",
      smtpHost: body.smtpHost ?? "",
      smtpPort: Number(body.smtpPort || 587),
      smtpUser: body.smtpUser ?? "",
      encryption: body.encryption || "TLS",
      senderName: body.senderName || "Trackolab",
      senderEmail: body.senderEmail || "",
      replyToEmail: body.replyToEmail || "",
      enabled: Boolean(body.enabled),
    };

    if (Array.isArray(body.templates)) {
      update.templates = body.templates;
    }
    if (body.smtpPassword && String(body.smtpPassword).trim().length > 0) {
      update.smtpPasswordEncrypted = encryptSecret(String(body.smtpPassword));
    }

    const updated = await EmailSettings.findOneAndUpdate(
      { key: "default" },
      { $set: update },
      { upsert: true, new: true }
    ).lean<any>();

    await logActivity({
      session: auth.session,
      action: "UPDATE_EMAIL_SETTINGS",
      module: "email",
      category: "settings",
    });

    return NextResponse.json({
      settings: {
        ...updated,
        smtpPasswordEncrypted: undefined,
        hasPassword: Boolean(updated?.smtpPasswordEncrypted),
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to save email settings" }, { status: 400 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth("email:write");
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const to = String(body.to || "").trim();
    if (!to || !to.includes("@")) {
      return NextResponse.json({ error: "Valid recipient email is required" }, { status: 400 });
    }
    await connectDB();
    const result = await sendEmail({
      to,
      subject: "Trackolab SMTP Test Email",
      html: `<div style="font-family:sans-serif;padding:16px"><h2>SMTP Connection Verified</h2><p>This test email was sent from your Trackolab Admin Panel at ${new Date().toISOString()}.</p></div>`,
    });

    if (!result.sent) {
      return NextResponse.json({ error: result.error || "Test email failed" }, { status: 400 });
    }

    await logActivity({
      session: auth.session,
      action: "TEST_EMAIL_SENT",
      module: "email",
      details: `Sent test email to ${to}`,
      category: "settings",
    });

    return NextResponse.json({ ok: true, messageId: result.messageId });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Test email failed" }, { status: 500 });
  }
}
