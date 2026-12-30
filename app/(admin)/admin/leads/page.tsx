"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Search, X, Trash2, Save, Phone, MessageCircle } from "lucide-react";
import { api } from "@/client/api";
import { formatDateTime } from "@/client/lib/utils";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";
import { darkInputCls, darkLabelCls } from "@/components/admin/AdminUI";

const STATUSES = ["New", "Contacted", "Qualified", "Proposal Sent", "Converted", "Lost"];

function whatsappHref(phone?: string): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  const full = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${full}`;
}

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
          <h2 className="text-xl font-extrabold text-white">Lead Management CRM</h2>
          <p className="text-xs text-slate-400">
            Track inquiries, one-click Call / WhatsApp, follow-ups, and UTM attribution.
          </p>
        </div>
        <a
          href="/api/admin/leads?format=csv"
          className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400 transition"
        >
          <Download className="h-4 w-4" /> Export CSV
        </a>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#22242E] bg-[#101116] p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone..."
            className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C10] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3 py-2 text-xs text-white"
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
          className="rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3 py-2 text-xs text-white"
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
      <div className="overflow-hidden rounded-2xl border border-[#22242E] bg-[#101116]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#22242E] bg-[#0B0C10] text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Lead</th>
                <th className="px-5 py-3.5">Source</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Quick Contact</th>
                <th className="px-5 py-3.5">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F212B]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                    Loading leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                    No leads match your filters yet.
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr
                    key={l._id}
                    onClick={() => openLead(l._id)}
                    className="cursor-pointer hover:bg-white/[0.03] transition"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-white">{l.name}</div>
                      <div className="text-[11px] text-slate-400">{l.email}</div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-300">{l.source}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-bold text-orange-400">
                        {l.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                      {l.phone ? (
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={`tel:${l.phone}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#2A2D3A] bg-[#0B0C10] px-2 py-1 text-[10px] font-bold text-sky-400 hover:bg-sky-500/10"
                          >
                            <Phone className="h-3 w-3" /> Call
                          </a>
                          <a
                            href={whatsappHref(l.phone)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-400 hover:bg-emerald-500/20"
                          >
                            <MessageCircle className="h-3 w-3" /> WhatsApp
                          </a>
                        </div>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-400">{formatDateTime(l.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-Over Detail Panel */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[#22242E] bg-[#0F1016] p-6 shadow-2xl space-y-6">
            <div className="flex items-start justify-between border-b border-[#1F212B] pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-white">{selected.name}</h2>
                <p className="text-xs text-slate-400">{selected.email}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {selected.phone && (
              <div className="flex gap-2">
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 py-2.5 text-xs font-bold text-sky-400"
                >
                  <Phone className="h-4 w-4" /> Call {selected.phone}
                </a>
                <a
                  href={whatsappHref(selected.phone)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-2.5 text-xs font-bold text-emerald-400"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp Chat
                </a>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-[#22242E] bg-[#0B0C10] p-3">
                <div className="text-slate-500 font-bold uppercase text-[10px]">Source</div>
                <div className="mt-0.5 font-semibold text-white">{selected.source}</div>
              </div>
              <div className="rounded-xl border border-[#22242E] bg-[#0B0C10] p-3">
                <div className="text-slate-500 font-bold uppercase text-[10px]">Interest</div>
                <div className="mt-0.5 font-semibold text-white">
                  {selected.productInterest || selected.serviceInterest || "—"}
                </div>
              </div>
              <div className="col-span-2 rounded-xl border border-[#22242E] bg-[#0B0C10] p-3">
                <div className="text-slate-500 font-bold uppercase text-[10px]">UTM Attribution</div>
                <div className="mt-0.5 font-semibold text-orange-400">
                  {[selected.utmSource, selected.utmMedium, selected.utmCampaign].filter(Boolean).join(" / ") || "Direct"}
                </div>
              </div>
            </div>

            {selected.message && (
              <div className="rounded-xl border border-[#22242E] bg-[#0B0C10] p-4 text-sm text-slate-300">
                {selected.message}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={darkLabelCls}>Status</label>
                <select
                  value={selected.status}
                  onChange={(e) => updateLead({ status: e.target.value })}
                  className={darkInputCls}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={darkLabelCls}>Follow-up Date</label>
                <input
                  type="date"
                  value={selected.followUpDate ? String(selected.followUpDate).slice(0, 10) : ""}
                  onChange={(e) => updateLead({ followUpDate: e.target.value || null })}
                  className={darkInputCls}
                />
              </div>
            </div>

            {/* Log Activity */}
            <div className="rounded-2xl border border-[#22242E] bg-[#0B0C10] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Log Activity
                </span>
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  className="rounded-lg border border-[#2A2D3A] bg-[#101116] px-2 py-1 text-xs text-white"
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
                className={darkInputCls}
              />
              <button
                type="button"
                onClick={() => {
                  if (!comment.trim()) return;
                  updateLead({ comment, activityType });
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400"
              >
                <Save className="h-3.5 w-3.5" /> Add Activity
              </button>
            </div>

            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                Activity Timeline
              </h3>
              <div className="space-y-2.5">
                {activities.map((a) => (
                  <div key={a._id} className="rounded-xl border border-[#1F212B] bg-[#0B0C10] p-3 text-xs">
                    <div className="flex items-center justify-between font-bold text-white">
                      <span className="capitalize">
                        {a.type.replace("_", " ")} • {a.userName}
                      </span>
                      <span className="text-slate-500 font-normal">
                        {formatDateTime(a.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-400">{a.content}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[#1F212B] pt-4">
              <button
                type="button"
                onClick={() => deleteLead(selected._id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20"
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
