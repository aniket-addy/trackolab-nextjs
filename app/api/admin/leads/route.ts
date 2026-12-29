import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { Lead } from "@/server/db/models";
import { requireAuth } from "@/server/auth/permissions";
import { escapeRegex } from "@/server/security/crypto";

export async function GET(req: Request) {
  const auth = await requireAuth("leads:read");
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const source = searchParams.get("source");
    const q = searchParams.get("q")?.trim();
    const format = searchParams.get("format");

    const filter: Record<string, any> = {};
    if (status && status !== "all") filter.status = status;
    if (source && source !== "all") filter.source = source;
    if (q) {
      const rx = escapeRegex(q);
      filter.$or = [
        { name: { $regex: rx, $options: "i" } },
        { email: { $regex: rx, $options: "i" } },
        { phone: { $regex: rx, $options: "i" } },
        { company: { $regex: rx, $options: "i" } },
      ];
    }

    const items = await Lead.find(filter)
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    if (format === "csv") {
      const headers = [
        "Name",
        "Email",
        "Phone",
        "Company",
        "Source",
        "Status",
        "Service",
        "Product",
        "UTM Source",
        "UTM Campaign",
        "Created At",
      ];
      const rows = items.map((l: any) =>
        [
          l.name,
          l.email,
          l.phone,
          l.company,
          l.source,
          l.status,
          l.serviceInterest,
          l.productInterest,
          l.utmSource,
          l.utmCampaign,
          l.createdAt ? new Date(l.createdAt).toISOString() : "",
        ]
          .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
          .join(",")
      );
      const csv = [headers.join(","), ...rows].join("\n");
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="trackolab-leads-${Date.now()}.csv"`,
        },
      });
    }

    return NextResponse.json({ items, total: items.length });
  } catch (err) {
    console.error("Leads GET error:", err);
    return NextResponse.json({ error: "Failed to load leads" }, { status: 500 });
  }
}
