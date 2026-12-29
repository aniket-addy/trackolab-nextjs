import { PaymentSettings } from "@/server/db/models";
import { decryptSecret, verifyHmacSha256 } from "@/server/security/crypto";

export async function getRazorpayCredentials() {
  const settings = await PaymentSettings.findOne({ key: "default" }).lean<any>();
  const rz = settings?.razorpay;
  if (!rz || !rz.enabled || !rz.keyId || !rz.keySecretEncrypted) {
    return null;
  }
  return {
    keyId: rz.keyId,
    keySecret: decryptSecret(rz.keySecretEncrypted),
    webhookSecret: rz.webhookSecretEncrypted
      ? decryptSecret(rz.webhookSecretEncrypted)
      : "",
    mode: rz.mode || "test",
    verified: Boolean(rz.verified),
    currency: settings?.currency || "INR",
  };
}

export async function getStripeCredentials() {
  const settings = await PaymentSettings.findOne({ key: "default" }).lean<any>();
  const st = settings?.stripe;
  if (!st || !st.enabled || !st.publishableKey || !st.secretKeyEncrypted) {
    return null;
  }
  return {
    publishableKey: st.publishableKey,
    secretKey: decryptSecret(st.secretKeyEncrypted),
    webhookSecret: st.webhookSecretEncrypted
      ? decryptSecret(st.webhookSecretEncrypted)
      : "",
    mode: st.mode || "test",
    verified: Boolean(st.verified),
    currency: settings?.currency || "INR",
  };
}

export function verifyRazorpayPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string,
  keySecret: string
): boolean {
  return verifyHmacSha256(`${orderId}|${paymentId}`, keySecret, signature);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string,
  webhookSecret: string
): boolean {
  return verifyHmacSha256(rawBody, webhookSecret, signature);
}
