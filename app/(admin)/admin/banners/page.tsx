"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Save, Trash2, Eye } from "lucide-react";
import { api } from "@/client/api";
import { HeroBanner } from "@/components/frontend/HeroBanner";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";
import type { BannerItem } from "@/client/types";

const EMPTY_BANNER: Partial<BannerItem> = {
  title: "New Hero Banner Heading",
  subtitle: "Technology & Digital Growth",
  description: "Describe your value proposition clearly.",
  desktopImage: "",
  mobileImage: "",
  backgroundImage: "",
  backgroundColor: "#FFFFFF",
  gradientFrom: "#FFF7ED",
  gradientTo: "#FFFFFF",
  textColor: "#0F172A",
  headingSize: "xl",
  alignment: "left",
  height: "medium",
  overlayColor: "#0F172A",
  overlayOpacity: 0,
  buttons: [
    { label: "Get a Quote", href: "/contact?type=quote", bgColor: "#F97316", textColor: "#FFFFFF", variant: "primary", enabled: true },
    { label: "Book a Demo", href: "/contact?type=demo", bgColor: "#0F172A", textColor: "#FFFFFF", variant: "secondary", enabled: true },
  ],
  order: 0,
  isActive: true,
};

export default function BannersAdminPage() {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [selected, setSelected] = useState<Partial<BannerItem>>(EMPTY_BANNER);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ items: BannerItem[] }>("/api/admin/resource/banners");
      setBanners(res.items || []);
      if (res.items?.length > 0 && !editingId) {
        setSelected(res.items[0]);
        setEditingId(res.items[0]._id);
      }
    } catch (err: any) {
      toast("error", err?.message || "Failed to load banners");
    }
  }, [editingId, toast]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/api/admin/resource/banners/${editingId}`, selected);
        toast("success", "Banner updated and live!");
      } else {
        const res = await api.post<{ item: BannerItem }>("/api/admin/resource/banners", selected);
        setEditingId(res.item._id);
        toast("success", "Banner created!");
      }
      load();
    } catch (err: any) {
      toast("error", err?.message || "Failed to save banner");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this banner?")) return;
    try {
      await api.del(`/api/admin/resource/banners/${id}`);
      setEditingId(null);
      setSelected(EMPTY_BANNER);
      toast("success", "Banner deleted");
      load();
    } catch (err: any) {
      toast("error", err?.message || "Delete failed");
    }
  }

  function updateButton(idx: number, patch: Record<string, any>) {
    const next = [...(selected.buttons || [])];
    next[idx] = { ...next[idx], ...patch };
    setSelected({ ...selected, buttons: next });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Hero Banner Management</h1>
          <p className="text-sm text-slate-500">
            Customize headings, gradients, colors, images, overlay opacity, and CTA buttons with live preview.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Eye className="h-4 w-4" /> {showPreview ? "Hide Preview" : "Show Preview"}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setSelected({ ...EMPTY_BANNER, order: banners.length + 1 });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" /> New Banner
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-5 py-2 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Banner"}
          </button>
        </div>
      </div>

      {/* Banner List Chips */}
      <div className="flex flex-wrap gap-2">
        {banners.map((b, i) => (
          <div
            key={b._id}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
              editingId === b._id
                ? "border-orange-500 bg-orange-50 text-orange-700"
                : "border-slate-200 bg-white text-slate-700"
            }`}
            onClick={() => {
              setEditingId(b._id);
              setSelected(b);
            }}
          >
            <span>
              #{i + 1} {b.title.slice(0, 28)}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(b._id);
              }}
              className="text-red-500 hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Live Preview */}
      {showPreview && (
        <div className="overflow-hidden rounded-3xl border-2 border-dashed border-orange-300 bg-white shadow-sm">
          <div className="bg-orange-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-600">
            Live Preview
          </div>
          <HeroBanner banners={[{ ...(selected as BannerItem), _id: editingId || "preview" }]} />
        </div>
      )}

      {/* Editor Form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Content & Media</h2>
          <div>
            <label className="text-xs font-bold uppercase text-slate-500">Heading</label>
            <input
              type="text"
              value={selected.title || ""}
              onChange={(e) => setSelected({ ...selected, title: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase text-slate-500">Subtitle Badge</label>
            <input
              type="text"
              value={selected.subtitle || ""}
              onChange={(e) => setSelected({ ...selected, subtitle: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase text-slate-500">Description</label>
            <textarea
              rows={3}
              value={selected.description || ""}
              onChange={(e) => setSelected({ ...selected, description: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase text-slate-500">Desktop Image URL</label>
              <input
                type="text"
                value={selected.desktopImage || ""}
                onChange={(e) => setSelected({ ...selected, desktopImage: e.target.value })}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-slate-500">Background Image URL</label>
              <input
                type="text"
                value={selected.backgroundImage || ""}
                onChange={(e) => setSelected({ ...selected, backgroundImage: e.target.value })}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Colors, Layout & Buttons</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold uppercase text-slate-500">Gradient From</label>
              <input
                type="color"
                value={selected.gradientFrom || "#FFF7ED"}
                onChange={(e) => setSelected({ ...selected, gradientFrom: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-slate-500">Gradient To</label>
              <input
                type="color"
                value={selected.gradientTo || "#FFFFFF"}
                onChange={(e) => setSelected({ ...selected, gradientTo: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-slate-500">Text Color</label>
              <input
                type="color"
                value={selected.textColor || "#0F172A"}
                onChange={(e) => setSelected({ ...selected, textColor: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold uppercase text-slate-500">Heading Size</label>
              <select
                value={selected.headingSize || "xl"}
                onChange={(e) => setSelected({ ...selected, headingSize: e.target.value as any })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="md">Medium</option>
                <option value="lg">Large</option>
                <option value="xl">XL</option>
                <option value="2xl">2XL</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-slate-500">Alignment</label>
              <select
                value={selected.alignment || "left"}
                onChange={(e) => setSelected({ ...selected, alignment: e.target.value as any })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-slate-500">Height</label>
              <select
                value={selected.height || "tall"}
                onChange={(e) => setSelected({ ...selected, height: e.target.value as any })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="compact">Compact</option>
                <option value="medium">Medium</option>
                <option value="tall">Tall</option>
                <option value="full">Full</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500">
              Overlay Opacity ({selected.overlayOpacity ?? 0}%)
            </label>
            <input
              type="range"
              min={0}
              max={90}
              value={selected.overlayOpacity ?? 0}
              onChange={(e) => setSelected({ ...selected, overlayOpacity: Number(e.target.value) })}
              className="w-full accent-orange-500"
            />
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500">CTA Buttons</span>
              <button
                type="button"
                onClick={() =>
                  setSelected({
                    ...selected,
                    buttons: [
                      ...(selected.buttons || []),
                      { label: "Learn More", href: "/contact", bgColor: "#F97316", textColor: "#FFFFFF", variant: "primary", enabled: true },
                    ],
                  })
                }
                className="text-xs font-bold text-orange-600 hover:underline"
              >
                + Add Button
              </button>
            </div>
            {(selected.buttons || []).map((btn, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-center rounded-xl bg-slate-50 p-2.5">
                <input
                  type="text"
                  value={btn.label}
                  onChange={(e) => updateButton(i, { label: e.target.value })}
                  placeholder="Label"
                  className="col-span-4 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                />
                <input
                  type="text"
                  value={btn.href}
                  onChange={(e) => updateButton(i, { href: e.target.value })}
                  placeholder="/link"
                  className="col-span-4 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                />
                <input
                  type="color"
                  value={btn.bgColor || "#F97316"}
                  onChange={(e) => updateButton(i, { bgColor: e.target.value })}
                  className="col-span-2 h-8 w-full rounded border border-slate-300"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSelected({
                      ...selected,
                      buttons: (selected.buttons || []).filter((_, idx) => idx !== i),
                    })
                  }
                  className="col-span-2 text-xs text-red-600 font-bold"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
