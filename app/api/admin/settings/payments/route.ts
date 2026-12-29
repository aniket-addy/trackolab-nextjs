import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { PaymentSettings, Transaction } from "@/server/db/models";
import { requireAuth } from "@/server/auth/permissions";
import { encryptSecret, maskSecret } from "@/server/security/crypto";
import { logActivity } from "@/server/services/audit";

export async function GET() {
  const auth = await requireAuth("payments:read");
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const [doc, transactions] = await Promise.all([
      PaymentSettings.findOneAndUpdate(
        { key: "default" },
        { $setOnInsert: { key: "default" } },
        { upsert: true, new: true }
      ).lean<any>(),
      Transaction.find({}).sort({ createdAt: -1 }).limit(100).lean(),
    ]);

    return NextResponse.json({
      settings: {
        currency: doc?.currency || "INR",
        successUrl: doc?.successUrl || "/contact?payment=success",
        failureUrl: doc?.failureUrl || "/contact?payment=failed",
        notifyAdminOnPayment: Boolean(doc?.notifyAdminOnPayment),
        razorpay: {
          enabled: Boolean(doc?.razorpay?.enabled),
          mode: doc?.razorpay?.mode || "test",
          keyId: doc?.razorpay?.keyId || "",
          hasKeySecret: Boolean(doc?.razorpay?.keySecretEncrypted),
          keySecretMasked: maskSecret(doc?.razorpay?.keySecretEncrypted),
          hasWebhookSecret: Boolean(doc?.razorpay?.webhookSecretEncrypted),
          verified: Boolean(doc?.razorpay?.verified),
        },
        stripe: {
          enabled: Boolean(doc?.stripe?.enabled),
          mode: doc?.stripe?.mode || "test",
          publishableKey: doc?.stripe?.publishableKey || "",
          hasSecretKey: Boolean(doc?.stripe?.secretKeyEncrypted),
          secretKeyMasked: maskSecret(doc?.stripe?.secretKeyEncrypted),
          hasWebhookSecret: Boolean(doc?.stripe?.webhookSecretEncrypted),
          verified: Boolean(doc?.stripe?.verified),
        },
      },
      transactions,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load payment settings" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const auth = await requireAuth("payments:write");
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    await connectDB();

    const setObj: Record<string, any> = {
      key: "default",
      currency: body.currency || "INR",
      successUrl: body.successUrl || "/contact?payment=success",
      failureUrl: body.failureUrl || "/contact?payment=failed",
      notifyAdminOnPayment: Boolean(body.notifyAdminOnPayment),
    };

    if (body.razorpay) {
      setObj["razorpay.enabled"] = Boolean(body.razorpay.enabled);
      setObj["razorpay.mode"] = body.razorpay.mode === "live" ? "live" : "test";
      setObj["razorpay.keyId"] = body.razorpay.keyId || "";
      if (body.razorpay.keySecret?.trim()) {
        setObj["razorpay.keySecretEncrypted"] = encryptSecret(body.razorpay.keySecret.trim());
      }
      if (body.razorpay.webhookSecret?.trim()) {
        setObj["razorpay.webhookSecretEncrypted"] = encryptSecret(body.razorpay.webhookSecret.trim());
      }
    }

    if (body.stripe) {
      setObj["stripe.enabled"] = Boolean(body.stripe.enabled);
      setObj["stripe.mode"] = body.stripe.mode === "live" ? "live" : "test";
      setObj["stripe.publishableKey"] = body.stripe.publishableKey || "";
      if (body.stripe.secretKey?.trim()) {
        setObj["stripe.secretKeyEncrypted"] = encryptSecret(body.stripe.secretKey.trim());
      }
      if (body.stripe.webhookSecret?.trim()) {
        setObj["stripe.webhookSecretEncrypted"] = encryptSecret(body.stripe.webhookSecret.trim());
      }
    }

    await PaymentSettings.findOneAndUpdate(
      { key: "default" },
      { $set: setObj },
      { upsert: true, new: true }
    );

    await logActivity({
      session: auth.session,
      action: "UPDATE_PAYMENT_SETTINGS",
      module: "payments",
      category: "payment",
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to save payment settings" }, { status: 400 });
  }
}
