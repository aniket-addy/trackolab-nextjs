"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Search, X, Trash2, Save } from "lucide-react";
import { api } from "@/client/api";
import { formatDateTime } from "@/client/lib/utils";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";

const STATUSES = ["New", "Contacted", "Qualified", "Proposal Sent", "Converted", "Lost"];

export default function LeadsAdminPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any | null>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [comment, setComment] = useState("");
  const [activityType, setActivityType] = useState("note");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (sourceFilter !== "all") qs.set("source", sourceFilter);
      if (search.trim()) qs.set("q", search.trim());
      const res = await api.get<{ items: any[] }>(`/api/admin/leads?${qs.toString()}`);
      setLeads(res.items || []);
    } catch (err: any) {
      toast("error", err?.message || "Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, sourceFilter, search, toast]);

  useEffect(() => {
    const t = setTimeout(loadLeads, 200);
    return () => clearTimeout(t);
  }, [loadLeads]);

  async function openLead(id: string) {
    try {
      const res = await api.get<{ lead: any; activities: any[] }>(`/api/admin/leads/${id}`);
      setSelected(res.lead);
      setActivities(res.activities || []);
      setComment("");
    } catch {
      toast("error", "Failed to load lead details");
    }
  }

  async function updateLead(patch: Record<string, any>) {
    if (!selected) return;
    try {
      const res = await api.put<{ lead: any }>(`/api/admin/leads/${selected._id}`, patch);
      setSelected(res.lead);
      toast("success", "Lead updated");
      openLead(selected._id);
      loadLeads();
    } catch (err: any) {
      toast("error", err?.message || "Update failed");
    }
  }

  async function deleteLead(id: string) {
    if (!confirm("Permanently delete this lead?")) return;
    try {
      await api.del(`/api/admin/leads/${id}`);
      setSelected(null);
      toast("success", "Lead deleted");
      loadLeads();
    } catch (err: any) {
      toast("error", err?.message || "Delete failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Lead Management CRM</h1>
          <p className="text-sm text-slate-500">
            Track enquiries, follow-ups, UTM attribution, and conversion status.
          </p>
        </div>
        <a
          href="/api/admin/leads?format=csv"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-orange-600"
        >
          <Download className="h-4 w-4" /> Export CSV
        </a>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Sources</option>
          <option value="Contact Form">Contact Form</option>
          <option value="Get a Quote">Get a Quote</option>
          <option value="Book a Demo">Book a Demo</option>
          <option value="CRM Enquiry">CRM Enquiry</option>
          <option value="HRMS Enquiry">HRMS Enquiry</option>
          <option value="Newsletter">Newsletter</option>
        </select>
      </div>

      {/* Leads Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Lead</th>
                <th className="px-5 py-3.5">Source</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">UTM Campaign</th>
                <th className="px-5 py-3.5">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                    Loading leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                    No leads match your filters yet.
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr
                    key={l._id}
                    onClick={() => openLead(l._id)}
                    className="cursor-pointer hover:bg-orange-50/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{l.name}</div>
                      <div className="text-xs text-slate-500">{l.email}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">{l.source}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-orange-600">
                        {l.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{l.utmCampaign || l.utmSource || "—"}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDateTime(l.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lead Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
          <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl space-y-6">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">{selected.name}</h2>
                <p className="text-sm text-slate-500">{selected.email}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-slate-400 font-bold uppercase">Phone</div>
                <div className="mt-0.5 font-semibold text-slate-900">{selected.phone || "—"}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-slate-400 font-bold uppercase">Source</div>
                <div className="mt-0.5 font-semibold text-slate-900">{selected.source}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-slate-400 font-bold uppercase">Interest</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.productInterest || selected.serviceInterest || "—"}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-slate-400 font-bold uppercase">UTM</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {[selected.utmSource, selected.utmMedium, selected.utmCampaign].filter(Boolean).join(" / ") || "Direct"}
                </div>
              </div>
            </div>

            {selected.message && (
              <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-700">
                {selected.message}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold uppercase text-slate-500">Status</label>
                <select
                  value={selected.status}
                  onChange={(e) => updateLead({ status: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-slate-500">Follow-up Date</label>
                <input
                  type="date"
                  value={selected.followUpDate ? String(selected.followUpDate).slice(0, 10) : ""}
                  onChange={(e) => updateLead({ followUpDate: e.target.value || null })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Add Note / Call Log */}
            <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-500">Log Activity</span>
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                >
                  <option value="note">Internal Note</option>
                  <option value="call">Call Log</option>
                  <option value="email">Email Sent</option>
                  <option value="follow_up">Follow-up</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add call summary, reminder, or internal note..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!comment.trim()) return;
                  updateLead({ comment, activityType });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
              >
                <Save className="h-3.5 w-3.5" /> Add Activity
              </button>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-3">Activity Timeline</h3>
              <div className="space-y-2.5">
                {activities.map((a) => (
                  <div key={a._id} className="rounded-xl bg-slate-50 p-3 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-700">
                      <span className="capitalize">{a.type.replace("_", " ")} • {a.userName}</span>
                      <span className="text-slate-400 font-normal">{formatDateTime(a.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-slate-600">{a.content}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => deleteLead(selected._id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" /> Delete Lead
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
