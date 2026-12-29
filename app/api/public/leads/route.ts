import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { Lead, LeadActivity, GlobalSettings } from "@/server/db/models";
import { leadCreateSchema } from "@/server/validation/schemas";
import { checkRateLimit, getClientIp } from "@/server/security/rateLimit";
import { sendTemplateEmail } from "@/server/services/email";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`lead:${ip}`, 8, 60_000 * 5);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();

    // Honeypot spam check
    if (body.website && String(body.website).trim() !== "") {
      return NextResponse.json({ ok: true, id: "filtered" });
    }

    const parsed = leadCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form data" },
        { status: 400 }
      );
    }

    await connectDB();

    // Duplicate protection (same email + source within 5 minutes)
    const fiveMinAgo = new Date(Date.now() - 5 * 60_000);
    const duplicate = await Lead.findOne({
      email: parsed.data.email.toLowerCase(),
      source: parsed.data.source,
      createdAt: { $gte: fiveMinAgo },
    });
    if (duplicate) {
      return NextResponse.json(
        {
          ok: true,
          id: String(duplicate._id),
          message: "We already received your request recently. Our team will reach out shortly.",
        },
        { status: 200 }
      );
    }

    const lead = await Lead.create({
      ...parsed.data,
      email: parsed.data.email.toLowerCase(),
      ipAddress: ip,
      status: "New",
    });

    await LeadActivity.create({
      leadId: lead._id,
      userName: "Website",
      type: "created",
      content: `Lead created via ${parsed.data.source}`,
    });

    // Attempt SMTP notifications (non-blocking; never fakes success)
    const settings = await GlobalSettings.findOne({ key: "default" }).lean<any>();
    const adminEmail = settings?.general?.email;
    const emailVars = {
      name: lead.name,
      email: lead.email,
      phone: lead.phone || "—",
      source: lead.source,
      enquiryType: lead.source,
      serviceInterest: lead.serviceInterest || lead.productInterest || "General",
      productInterest: lead.productInterest || "Trackolab Suite",
      preferredDate: lead.preferredDate || "TBD",
      preferredTime: lead.preferredTime || "",
      message: lead.message || "—",
    };

    const templateKey =
      lead.source === "Book a Demo"
        ? "demo_booking_confirmation"
        : lead.source === "Get a Quote"
        ? "quote_request_confirmation"
        : lead.source === "Newsletter"
        ? "newsletter_subscription"
        : "contact_confirmation";

    void sendTemplateEmail(templateKey, lead.email, emailVars);
    if (adminEmail) {
      void sendTemplateEmail("new_lead_notification", adminEmail, emailVars);
    }

    return NextResponse.json(
      {
        ok: true,
        id: String(lead._id),
        message: "Thank you! Your enquiry has been submitted successfully.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Lead submission error:", err);
    return NextResponse.json(
      { error: "Unable to submit your request right now. Please try again later." },
      { status: 500 }
    );
  }
}
