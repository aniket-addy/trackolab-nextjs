"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  BookOpen,
  FileText,
  Package,
  CalendarCheck,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { api } from "@/client/api";
import { formatDateTime } from "@/client/lib/utils";

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/admin/dashboard")
      .then((res) => setData(res))
      .catch((err) => setError(err?.message || "Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-20 text-center text-sm text-slate-500">Loading live metrics...</div>;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-300">
        {error}
      </div>
    );
  }

  const s = data?.stats || {};
  const kpis = [
    { label: "Total Leads", value: s.totalLeads ?? 0, icon: Users, href: "/admin/leads" },
    { label: "New Enquiries", value: s.newLeads ?? 0, icon: UserPlus, href: "/admin/leads?status=New" },
    { label: "Converted Leads", value: s.convertedLeads ?? 0, icon: CheckCircle2, href: "/admin/leads?status=Converted" },
    { label: "Demo Requests", value: s.demoRequests ?? 0, icon: CalendarCheck, href: "/admin/leads?source=Book%20a%20Demo" },
    { label: "Published Pages", value: s.publishedPages ?? 0, icon: FileText, href: "/admin/pages" },
    { label: "Blog Posts", value: s.totalBlogs ?? 0, icon: BookOpen, href: "/admin/blog" },
    { label: "Products", value: s.totalProducts ?? 0, icon: Package, href: "/admin/products" },
    { label: "Pending Follow-ups", value: s.pendingFollowUps ?? 0, icon: Clock, href: "/admin/leads" },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#22242E] bg-[#101116] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-white">Workspace Overview</h2>
            <p className="mt-1 text-xs text-slate-400">
              Real-time metrics synced directly from MongoDB Atlas.
            </p>
          </div>
          <Link
            href="/admin/page-builder"
            className="rounded-full bg-orange-500 px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400 transition"
          >
            Manage Home Sections
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => (
            <Link
              key={k.label}
              href={k.href}
              className="rounded-xl border border-[#232530] bg-[#0B0C10] p-5 transition hover:border-orange-500/60"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {k.label}
                </span>
                <k.icon className="h-4 w-4 text-orange-400" />
              </div>
              <div className="mt-3 text-3xl font-black text-white tabular-nums">{k.value}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#22242E] bg-[#101116] p-6">
          <h3 className="text-sm font-bold text-white">Leads by Status</h3>
          <div className="mt-4 h-60 w-full">
            {(data?.statusBreakdown || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                No lead data recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.statusBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F212B" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#13141B",
                      border: "1px solid #262834",
                      borderRadius: "10px",
                      color: "#fff",
                    }}
                  />
                  <Bar dataKey="value" fill="#f97316" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#22242E] bg-[#101116] p-6">
          <h3 className="text-sm font-bold text-white">Leads by Source</h3>
          <div className="mt-4 h-60 w-full">
            {(data?.sourceBreakdown || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                No lead sources recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.sourceBreakdown} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F212B" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                  <YAxis dataKey="name" type="category" width={115} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#13141B",
                      border: "1px solid #262834",
                      borderRadius: "10px",
                      color: "#fff",
                    }}
                  />
                  <Bar dataKey="value" fill="#fb923c" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Recent Leads & Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#22242E] bg-[#101116] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white">Recent Leads</h3>
            <Link href="/admin/leads" className="text-xs font-bold text-orange-400 hover:underline">
              View All →
            </Link>
          </div>
          {(data?.recentLeads || []).length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No leads submitted yet.</p>
          ) : (
            <div className="divide-y divide-[#1F212B]">
              {data.recentLeads.map((l: any) => (
                <div key={l._id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-sm font-bold text-white">{l.name}</div>
                    <div className="text-xs text-slate-400">
                      {l.email} • {l.source}
                    </div>
                  </div>
                  <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-bold text-orange-400">
                    {l.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#22242E] bg-[#101116] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white">Recent Admin Activity</h3>
            <Link href="/admin/logs" className="text-xs font-bold text-orange-400 hover:underline">
              Audit Log →
            </Link>
          </div>
          {(data?.recentActivities || []).length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No activity logged yet.</p>
          ) : (
            <div className="divide-y divide-[#1F212B]">
              {data.recentActivities.map((a: any) => (
                <div key={a._id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-xs font-bold text-white">
                      {a.action} <span className="text-slate-500 font-medium">({a.module})</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {a.userEmail} • {a.details || "—"}
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-500 whitespace-nowrap">
                    {formatDateTime(a.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
