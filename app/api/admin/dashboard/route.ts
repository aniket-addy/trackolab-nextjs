import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import {
  ActivityLog,
  BlogPost,
  Lead,
  Page,
  Product,
  Service,
  Transaction,
} from "@/server/db/models";
import { requireAuth } from "@/server/auth/permissions";

export async function GET() {
  const auth = await requireAuth("dashboard:read");
  if (auth.error) return auth.error;

  try {
    await connectDB();

    const [
      totalLeads,
      newLeads,
      contactedLeads,
      qualifiedLeads,
      convertedLeads,
      lostLeads,
      demoRequests,
      totalBlogs,
      publishedPages,
      totalProducts,
      totalServices,
      pendingFollowUps,
      recentActivities,
      recentLeads,
      statusBreakdown,
      sourceBreakdown,
      succeededTx,
    ] = await Promise.all([
      Lead.countDocuments(),
      Lead.countDocuments({ status: "New" }),
      Lead.countDocuments({ status: "Contacted" }),
      Lead.countDocuments({ status: "Qualified" }),
      Lead.countDocuments({ status: "Converted" }),
      Lead.countDocuments({ status: "Lost" }),
      Lead.countDocuments({ source: "Book a Demo" }),
      BlogPost.countDocuments(),
      Page.countDocuments({ status: "published" }),
      Product.countDocuments(),
      Service.countDocuments(),
      Lead.countDocuments({ followUpDate: { $lte: new Date() }, status: { $nin: ["Converted", "Lost"] } }),
      ActivityLog.find({}).sort({ createdAt: -1 }).limit(10).lean(),
      Lead.find({}).sort({ createdAt: -1 }).limit(6).lean(),
      Lead.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Lead.aggregate([{ $group: { _id: "$source", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 6 }]),
      Transaction.countDocuments({ status: "succeeded" }),
    ]);

    return NextResponse.json({
      stats: {
        totalLeads,
        newLeads,
        contactedLeads,
        qualifiedLeads,
        convertedLeads,
        lostLeads,
        demoRequests,
        totalBlogs,
        publishedPages,
        totalProducts,
        totalServices,
        pendingFollowUps,
        succeededTx,
      },
      statusBreakdown: statusBreakdown.map((x: any) => ({ name: x._id || "Unknown", value: x.count })),
      sourceBreakdown: sourceBreakdown.map((x: any) => ({ name: x._id || "Other", value: x.count })),
      recentActivities,
      recentLeads,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    return NextResponse.json({ error: "Failed to load dashboard metrics" }, { status: 500 });
  }
}
