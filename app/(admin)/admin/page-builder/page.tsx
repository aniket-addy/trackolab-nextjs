"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Copy, Plus, Trash2, Check } from "lucide-react";
import { api } from "@/client/api";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";

const SECTION_TYPES = [
  "hero",
  "intro",
  "products",
  "services",
  "why_choose",
  "industries",
  "portfolio",
  "process",
  "tech_stack",
  "testimonials",
  "case_studies",
  "stats",
  "faq",
  "blog",
  "cta",
  "custom_rich_text",
  "contact_form",
];

export default function PageBuilderPage() {
  const [pages, setPages] = useState<any[]>([]);
  const [pageId, setPageId] = useState("");
  const [sections, setSections] = useState<any[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  useEffect(() => {
    api
      .get<{ items: any[] }>("/api/admin/resource/pages")
      .then((res) => {
        setPages(res.items || []);
        const home = res.items?.find((p) => p.isHomepage || p.slug === "home") || res.items?.[0];
        if (home) setPageId(home._id);
      })
      .catch(() => toast("error", "Failed to load pages"));
  }, [toast]);

  useEffect(() => {
    if (!pageId) return;
    api
      .get<{ sections: any[] }>(`/api/admin/pages/${pageId}/sections`)
      .then((res) => {
        setSections(res.sections || []);
        setSelectedIdx(res.sections?.length > 0 ? 0 : null);
      })
      .catch(() => toast("error", "Failed to load sections"));
  }, [pageId, toast]);

  async function handleSave() {
    if (!pageId) return;
    setSaving(true);
    try {
      const res = await api.put<{ sections: any[] }>(`/api/admin/pages/${pageId}/sections`, {
        sections,
      });
      setSections(res.sections || []);
      toast("success", "Changes saved successfully!");
    } catch (err: any) {
      toast("error", err?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSections(copy);
    setSelectedIdx(target);
  }

  function duplicate(idx: number) {
    const s = { ...sections[idx] };
    delete s._id;
    s.title = `${s.title} (Copy)`;
    const copy = [...sections];
    copy.splice(idx + 1, 0, s);
    setSections(copy);
    setSelectedIdx(idx + 1);
  }

  function addSection(type: string) {
    const next = {
      type,
      title: `New ${type.replace(/_/g, " ")} section`,
      subtitle: "",
      description: "",
      backgroundColor: "#FFFFFF",
      textColor: "#0F172A",
      enabled: true,
      showOnDesktop: true,
      showOnMobile: true,
      cards: [],
      buttons: [],
    };
    setSections([...sections, next]);
    setSelectedIdx(sections.length);
  }

  const active = selectedIdx !== null ? sections[selectedIdx] : null;

  return (
    <div className="space-y-6">
      {/* Top Card: One-Click Sections Control (Exact Reference Style) */}
      <div className="rounded-2xl border border-[#22242E] bg-[#101116] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-white">Home Page Sections Control</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Show or hide any page section in one click.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={pageId}
              onChange={(e) => setPageId(e.target.value)}
              className="rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3.5 py-2 text-xs font-semibold text-white focus:border-orange-500 focus:outline-none"
            >
              {pages.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} (/{p.slug})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !pageId}
              className="rounded-full bg-orange-500 px-6 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-orange-500/20 hover:bg-orange-400 disabled:opacity-60 cursor-pointer transition"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Toggle Cards Grid */}
        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((s, i) => (
            <div
              key={s._id || `ctrl-${i}`}
              onClick={() => setSelectedIdx(i)}
              className={`group flex items-start justify-between gap-3 rounded-xl border p-4 cursor-pointer transition ${
                selectedIdx === i
                  ? "border-orange-500/70 bg-[#14161D]"
                  : "border-[#232530] bg-[#0B0C10] hover:border-[#343846]"
              }`}
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">
                  {s.title || s.type.replace(/_/g, " ")}
                </div>
                <div className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-500 font-mono">
                  {s.type}
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const copy = [...sections];
                  copy[i] = { ...copy[i], enabled: !copy[i].enabled };
                  setSections(copy);
                }}
                aria-label="Toggle section"
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition cursor-pointer ${
                  s.enabled
                    ? "bg-orange-500 text-white"
                    : "border border-[#3A3E4F] bg-transparent text-transparent"
                }`}
              >
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Grid: Reorder / Add + Section Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-2xl border border-[#22242E] bg-[#101116] p-4">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Add Section Template
            </label>
            <div className="mt-2 flex gap-2">
              <select
                id="add-sec-select"
                className="flex-1 rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3 py-2 text-xs text-white"
                defaultValue="cta"
              >
                {SECTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  const sel = document.getElementById("add-sec-select") as HTMLSelectElement;
                  addSection(sel?.value || "cta");
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-400"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {sections.map((s, i) => (
              <div
                key={s._id || `ord-${i}`}
                onClick={() => setSelectedIdx(i)}
                className={`flex items-center justify-between gap-2 rounded-xl border p-3 cursor-pointer transition ${
                  selectedIdx === i
                    ? "border-orange-500/70 bg-orange-500/10"
                    : "border-[#22242E] bg-[#101116] hover:border-[#343846]"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-orange-300">
                      {s.type}
                    </span>
                    {!s.enabled && (
                      <span className="text-[10px] font-bold text-red-400 uppercase">Hidden</span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-xs font-bold text-white">
                    {s.title || s.type}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button type="button" onClick={() => move(i, -1)} className="p-1 text-slate-400 hover:text-white">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} className="p-1 text-slate-400 hover:text-white">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => duplicate(i)} className="p-1 text-slate-400 hover:text-orange-400">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSections(sections.filter((_, idx) => idx !== i));
                      setSelectedIdx(null);
                    }}
                    className="p-1 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section Inspector */}
        <div className="lg:col-span-7">
          {!active ? (
            <div className="rounded-2xl border border-dashed border-[#2A2D3A] bg-[#101116] p-12 text-center text-xs text-slate-500">
              Select a section to edit its heading, subtitle, description, image, or colors.
            </div>
          ) : (
            <div className="rounded-2xl border border-[#22242E] bg-[#101116] p-6 space-y-4">
              <h3 className="text-base font-extrabold text-white capitalize">
                Edit — {active.type.replace(/_/g, " ")}
              </h3>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Section Heading
                </label>
                <input
                  type="text"
                  value={active.title || ""}
                  onChange={(e) => {
                    const copy = [...sections];
                    copy[selectedIdx!] = { ...active, title: e.target.value };
                    setSections(copy);
                  }}
                  className="mt-1 w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3.5 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={active.subtitle || ""}
                  onChange={(e) => {
                    const copy = [...sections];
                    copy[selectedIdx!] = { ...active, subtitle: e.target.value };
                    setSections(copy);
                  }}
                  className="mt-1 w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3.5 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={active.description || ""}
                  onChange={(e) => {
                    const copy = [...sections];
                    copy[selectedIdx!] = { ...active, description: e.target.value };
                    setSections(copy);
                  }}
                  className="mt-1 w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3.5 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Section Image URL
                </label>
                <input
                  type="text"
                  value={active.image || ""}
                  onChange={(e) => {
                    const copy = [...sections];
                    copy[selectedIdx!] = { ...active, image: e.target.value };
                    setSections(copy);
                  }}
                  placeholder="/images/about-trackolab.jpg"
                  className="mt-1 w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3.5 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Background Color
                  </label>
                  <input
                    type="color"
                    value={active.backgroundColor || "#FFFFFF"}
                    onChange={(e) => {
                      const copy = [...sections];
                      copy[selectedIdx!] = { ...active, backgroundColor: e.target.value };
                      setSections(copy);
                    }}
                    className="mt-1 h-10 w-full rounded-lg border border-[#2A2D3A] bg-[#0B0C10]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Text Color
                  </label>
                  <input
                    type="color"
                    value={active.textColor || "#0F172A"}
                    onChange={(e) => {
                      const copy = [...sections];
                      copy[selectedIdx!] = { ...active, textColor: e.target.value };
                      setSections(copy);
                    }}
                    className="mt-1 h-10 w-full rounded-lg border border-[#2A2D3A] bg-[#0B0C10]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
