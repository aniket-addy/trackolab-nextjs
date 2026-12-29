import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { Form, FormSubmission, Lead } from "@/server/db/models";
import { checkRateLimit, getClientIp } from "@/server/security/rateLimit";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`form:${ip}`, 10, 60_000 * 5);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many submissions. Please wait." }, { status: 429 });
  }

  try {
    const { slug } = await context.params;
    const body = await req.json();
    await connectDB();

    const form = await Form.findOne({ slug, isActive: true }).lean<any>();
    if (!form) {
      return NextResponse.json({ error: "Form not found or inactive" }, { status: 404 });
    }

    const data = body.data || {};
    for (const field of form.fields || []) {
      if (field.required && (!data[field.name] || String(data[field.name]).trim() === "")) {
        return NextResponse.json(
          { error: `${field.label} is required` },
          { status: 400 }
        );
      }
    }

    const submission = await FormSubmission.create({
      formId: (form as any)._id,
      formSlug: slug,
      data,
      ipAddress: ip,
      utmSource: body.utmSource || "",
      utmMedium: body.utmMedium || "",
      utmCampaign: body.utmCampaign || "",
    });

    // Also capture into Leads CRM if email present
    if (data.email && typeof data.email === "string") {
      await Lead.create({
        name: String(data.name || "Website Enquiry"),
        email: data.email.toLowerCase(),
        phone: String(data.phone || ""),
        message: String(data.message || JSON.stringify(data)),
        serviceInterest: String(data.service || form.name),
        source: "Contact Form",
        status: "New",
        utmSource: body.utmSource || "",
        utmMedium: body.utmMedium || "",
        utmCampaign: body.utmCampaign || "",
        ipAddress: ip,
      });
    }

    return NextResponse.json({
      ok: true,
      id: String(submission._id),
      message: form.successMessage || "Submitted successfully.",
    });
  } catch (err) {
    console.error("Form submission error:", err);
    return NextResponse.json({ error: "Failed to submit form" }, { status: 500 });
  }
}
