"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api } from "@/client/api";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";

export default function GlobalSettingsPage() {
  const [settings, setSettings] = useState<any>({
    general: {},
    theme: {},
    header: {},
    footer: {},
  });
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  useEffect(() => {
    api
      .get<{ settings: any }>("/api/admin/settings/global")
      .then((res) => setSettings(res.settings || {}))
      .catch(() => toast("error", "Failed to load settings"));
  }, [toast]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/api/admin/settings/global", settings);
      toast("success", "Global settings saved!");
    } catch (err: any) {
      toast("error", err?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">General & Theme Settings</h1>
        <p className="text-sm text-slate-500">Control branding, contact details, colors, and header/footer CTAs.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Company Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Company Name"
              value={settings.general?.companyName || ""}
              onChange={(e) => setSettings({ ...settings, general: { ...settings.general, companyName: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Logo URL"
              value={settings.general?.logo || ""}
              onChange={(e) => setSettings({ ...settings, general: { ...settings.general, logo: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Phone Number"
              value={settings.general?.phone || ""}
              onChange={(e) => setSettings({ ...settings, general: { ...settings.general, phone: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Contact Email"
              value={settings.general?.email || ""}
              onChange={(e) => setSettings({ ...settings, general: { ...settings.general, email: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="Office Address"
            value={settings.general?.address || ""}
            onChange={(e) => setSettings({ ...settings, general: { ...settings.general, address: e.target.value } })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Brand Theme Colors</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { key: "primaryColor", label: "Primary", fallback: "#F97316" },
              { key: "secondaryColor", label: "Secondary", fallback: "#0F172A" },
              { key: "accentColor", label: "Accent", fallback: "#EA580C" },
              { key: "backgroundColor", label: "Background", fallback: "#FFFFFF" },
            ].map((c) => (
              <div key={c.key}>
                <label className="text-xs font-bold uppercase text-slate-500">{c.label}</label>
                <input
                  type="color"
                  value={settings.theme?.[c.key] || c.fallback}
                  onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme, [c.key]: e.target.value } })}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Header CTA Buttons</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Primary CTA Label (e.g. Get a Quote)"
              value={settings.header?.primaryCtaLabel || ""}
              onChange={(e) => setSettings({ ...settings, header: { ...settings.header, primaryCtaLabel: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Primary CTA Link"
              value={settings.header?.primaryCtaHref || ""}
              onChange={(e) => setSettings({ ...settings, header: { ...settings.header, primaryCtaHref: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Secondary CTA Label (e.g. Book a Demo)"
              value={settings.header?.secondaryCtaLabel || ""}
              onChange={(e) => setSettings({ ...settings, header: { ...settings.header, secondaryCtaLabel: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Secondary CTA Link"
              value={settings.header?.secondaryCtaHref || ""}
              onChange={(e) => setSettings({ ...settings, header: { ...settings.header, secondaryCtaHref: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Global Settings"}
        </button>
      </form>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
