import nodemailer from "nodemailer";
import { EmailSettings } from "@/server/db/models";
import { decryptSecret } from "@/server/security/crypto";

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface EmailSendResult {
  sent: boolean;
  messageId?: string;
  error?: string;
}

export function interpolateTemplate(
  template: string,
  variables: Record<string, string | number | undefined | null>
): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => {
    const val = variables[key];
    return val !== undefined && val !== null ? String(val) : "";
  });
}

async function getSmtpConfig() {
  const settings = await EmailSettings.findOne({ key: "default" }).lean<any>();
  const host = settings?.smtpHost || process.env.SMTP_HOST || "";
  const port = settings?.smtpPort || Number(process.env.SMTP_PORT || 587);
  const user = settings?.smtpUser || process.env.SMTP_USER || "";
  const pass = settings?.smtpPasswordEncrypted
    ? decryptSecret(settings.smtpPasswordEncrypted)
    : process.env.SMTP_PASS || "";
  const encryption = settings?.encryption || "TLS";
  const senderName = settings?.senderName || process.env.SMTP_FROM_NAME || "Trackolab";
  const senderEmail = settings?.senderEmail || process.env.SMTP_FROM_EMAIL || process.env.SMTP_FROM || user;
  const replyToEmail = settings?.replyToEmail || senderEmail;
  const enabled = settings ? Boolean(settings.enabled) : Boolean(host && user && pass);

  return { host, port, user, pass, encryption, senderName, senderEmail, replyToEmail, enabled, settings };
}

export async function sendEmail(options: SendMailOptions): Promise<EmailSendResult> {
  try {
    const config = await getSmtpConfig();
    if (!config.enabled || !config.host || !config.user || !config.pass) {
      return {
        sent: false,
        error: "SMTP is not configured or disabled. Please configure it in Admin → Email Settings.",
      };
    }

    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.encryption === "SSL" || config.port === 465,
      auth: {
        user: config.user,
        pass: config.pass,
      },
      tls: config.encryption === "NONE" ? { rejectUnauthorized: false } : undefined,
    });

    const info = await transporter.sendMail({
      from: `"${config.senderName}" <${config.senderEmail}>`,
      to: options.to,
      replyTo: options.replyTo || config.replyToEmail,
      subject: options.subject,
      html: options.html,
      text: options.text || options.html.replace(/<[^>]+>/g, " "),
    });

    return { sent: true, messageId: info.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send email";
    return { sent: false, error: message };
  }
}

export async function sendTemplateEmail(
  templateKey: string,
  to: string,
  variables: Record<string, string | number | undefined | null>
): Promise<EmailSendResult> {
  try {
    const settings = await EmailSettings.findOne({ key: "default" }).lean<any>();
    const template = settings?.templates?.find(
      (t: { key: string; enabled: boolean }) => t.key === templateKey && t.enabled
    );
    if (!template) {
      return { sent: false, error: `Email template '${templateKey}' not found or disabled.` };
    }
    const subject = interpolateTemplate(template.subject, variables);
    const body = interpolateTemplate(template.body, variables);
    return sendEmail({ to, subject, html: body });
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : "Template email failed" };
  }
}
