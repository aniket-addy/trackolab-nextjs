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
    return <div className="py-20 text-center text-sm text-slate-400">Loading live metrics...</div>;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {error}
      </div>
    );
  }

  const s = data?.stats || {};
  const kpis = [
    { label: "Total Leads", value: s.totalLeads ?? 0, icon: Users, href: "/admin/leads", color: "bg-orange-50 text-orange-600" },
    { label: "New Enquiries", value: s.newLeads ?? 0, icon: UserPlus, href: "/admin/leads?status=New", color: "bg-blue-50 text-blue-600" },
    { label: "Converted Leads", value: s.convertedLeads ?? 0, icon: CheckCircle2, href: "/admin/leads?status=Converted", color: "bg-emerald-50 text-emerald-600" },
    { label: "Demo Requests", value: s.demoRequests ?? 0, icon: CalendarCheck, href: "/admin/leads?source=Book%20a%20Demo", color: "bg-purple-50 text-purple-600" },
    { label: "Published Pages", value: s.publishedPages ?? 0, icon: FileText, href: "/admin/pages", color: "bg-slate-100 text-slate-700" },
    { label: "Blog Posts", value: s.totalBlogs ?? 0, icon: BookOpen, href: "/admin/blog", color: "bg-amber-50 text-amber-600" },
    { label: "Products", value: s.totalProducts ?? 0, icon: Package, href: "/admin/products", color: "bg-indigo-50 text-indigo-600" },
    { label: "Pending Follow-ups", value: s.pendingFollowUps ?? 0, icon: Clock, href: "/admin/leads", color: "bg-red-50 text-red-600" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-slate-500">
          Real-time statistics loaded directly from MongoDB Atlas.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <Link
            key={k.label}
            href={k.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-orange-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {k.label}
              </span>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${k.color}`}>
                <k.icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-3xl font-black text-slate-900">{k.value}</div>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">Leads by Status</h2>
          <div className="mt-4 h-64 w-full">
            {(data?.statusBreakdown || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No lead data recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.statusBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#f97316" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">Leads by Source</h2>
          <div className="mt-4 h-64 w-full">
            {(data?.sourceBreakdown || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No lead sources recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.sourceBreakdown} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                  <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#0f172a" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Recent Leads & Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recent Leads</h2>
            <Link href="/admin/leads" className="text-xs font-bold text-orange-600 hover:underline">
              View All →
            </Link>
          </div>
          {(data?.recentLeads || []).length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">No leads submitted yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentLeads.map((l: any) => (
                <div key={l._id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{l.name}</div>
                    <div className="text-xs text-slate-500">
                      {l.email} • {l.source}
                    </div>
                  </div>
                  <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-600">
                    {l.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recent Admin Activity</h2>
            <Link href="/admin/logs" className="text-xs font-bold text-orange-600 hover:underline">
              Audit Log →
            </Link>
          </div>
          {(data?.recentActivities || []).length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">No activity logged yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentActivities.map((a: any) => (
                <div key={a._id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {a.action} <span className="text-slate-400 font-medium">({a.module})</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {a.userEmail} • {a.details || "—"}
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap">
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
