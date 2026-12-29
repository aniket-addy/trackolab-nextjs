"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Copy, Plus, Save, Trash2, Eye, EyeOff } from "lucide-react";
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
      toast("success", "Page layout saved and published!");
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Dynamic Page Builder</h1>
          <p className="text-sm text-slate-500">
            Add, duplicate, reorder, toggle visibility, and customize every section without code.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={pageId}
            onChange={(e) => setPageId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold"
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-5 py-2 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Layout"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Section Stack */}
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <label className="text-xs font-bold uppercase text-slate-500">Add Section Template</label>
            <div className="mt-2 flex gap-2">
              <select
                id="add-sec-select"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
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
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {sections.map((s, i) => (
              <div
                key={s._id || `tmp-${i}`}
                onClick={() => setSelectedIdx(i)}
                className={`flex items-center justify-between gap-2 rounded-2xl border p-3.5 cursor-pointer transition ${
                  selectedIdx === i
                    ? "border-orange-500 bg-orange-50"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                      {s.type}
                    </span>
                    {!s.enabled && (
                      <span className="text-[10px] font-bold text-red-500 uppercase">Hidden</span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm font-bold text-slate-900">
                    {s.title || s.type}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button type="button" onClick={() => move(i, -1)} className="p-1 text-slate-500 hover:text-slate-900">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} className="p-1 text-slate-500 hover:text-slate-900">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => duplicate(i)} className="p-1 text-slate-500 hover:text-orange-600">
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const copy = [...sections];
                      copy[i] = { ...copy[i], enabled: !copy[i].enabled };
                      setSections(copy);
                    }}
                    className="p-1 text-slate-500 hover:text-slate-900"
                  >
                    {s.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-red-400" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSections(sections.filter((_, idx) => idx !== i));
                      setSelectedIdx(null);
                    }}
                    className="p-1 text-red-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section Inspector */}
        <div className="lg:col-span-7">
          {!active ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-400">
              Select a section on the left to edit its heading, colors, and visibility.
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 capitalize">
                Editing: {active.type.replace(/_/g, " ")}
              </h2>
              <div>
                <label className="text-xs font-bold uppercase text-slate-500">Section Heading</label>
                <input
                  type="text"
                  value={active.title || ""}
                  onChange={(e) => {
                    const copy = [...sections];
                    copy[selectedIdx!] = { ...active, title: e.target.value };
                    setSections(copy);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-slate-500">Subtitle Badge</label>
                <input
                  type="text"
                  value={active.subtitle || ""}
                  onChange={(e) => {
                    const copy = [...sections];
                    copy[selectedIdx!] = { ...active, subtitle: e.target.value };
                    setSections(copy);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-slate-500">Description</label>
                <textarea
                  rows={3}
                  value={active.description || ""}
                  onChange={(e) => {
                    const copy = [...sections];
                    copy[selectedIdx!] = { ...active, description: e.target.value };
                    setSections(copy);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">Background Color</label>
                  <input
                    type="color"
                    value={active.backgroundColor || "#FFFFFF"}
                    onChange={(e) => {
                      const copy = [...sections];
                      copy[selectedIdx!] = { ...active, backgroundColor: e.target.value };
                      setSections(copy);
                    }}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">Text Color</label>
                  <input
                    type="color"
                    value={active.textColor || "#0F172A"}
                    onChange={(e) => {
                      const copy = [...sections];
                      copy[selectedIdx!] = { ...active, textColor: e.target.value };
                      setSections(copy);
                    }}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={active.enabled !== false}
                    onChange={(e) => {
                      const copy = [...sections];
                      copy[selectedIdx!] = { ...active, enabled: e.target.checked };
                      setSections(copy);
                    }}
                  />
                  Section Enabled
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={active.showOnDesktop !== false}
                    onChange={(e) => {
                      const copy = [...sections];
                      copy[selectedIdx!] = { ...active, showOnDesktop: e.target.checked };
                      setSections(copy);
                    }}
                  />
                  Visible on Desktop
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={active.showOnMobile !== false}
                    onChange={(e) => {
                      const copy = [...sections];
                      copy[selectedIdx!] = { ...active, showOnMobile: e.target.checked };
                      setSections(copy);
                    }}
                  />
                  Visible on Mobile
                </label>
              </div>
              {active.type === "custom_rich_text" && (
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">Custom HTML Content</label>
                  <textarea
                    rows={6}
                    value={active.metadata?.html || ""}
                    onChange={(e) => {
                      const copy = [...sections];
                      copy[selectedIdx!] = {
                        ...active,
                        metadata: { ...(active.metadata || {}), html: e.target.value },
                      };
                      setSections(copy);
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
                  />
                </div>
              )}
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
