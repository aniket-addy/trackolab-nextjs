"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api } from "@/client/api";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";
import {
  AdminCard,
  ImageUploadInput,
  SectionBgPicker,
  darkInputCls,
  darkLabelCls,
} from "@/components/admin/AdminUI";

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
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white">General & Branding Settings</h2>
          <p className="text-xs text-slate-400">
            Update logo, contact details, theme colors, and header CTA buttons.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <AdminCard title="Branding & Contact Information" subtitle="Used across Header, Footer, and Contact forms.">
        <ImageUploadInput
          label="Site Logo"
          value={settings.general?.logo}
          folder="branding"
          onChange={(url) =>
            setSettings({ ...settings, general: { ...settings.general, logo: url } })
          }
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={darkLabelCls}>Company Name</label>
            <input
              type="text"
              value={settings.general?.companyName || ""}
              onChange={(e) =>
                setSettings({ ...settings, general: { ...settings.general, companyName: e.target.value } })
              }
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>Phone Number</label>
            <input
              type="text"
              value={settings.general?.phone || ""}
              onChange={(e) =>
                setSettings({ ...settings, general: { ...settings.general, phone: e.target.value } })
              }
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>Contact Email</label>
            <input
              type="email"
              value={settings.general?.email || ""}
              onChange={(e) =>
                setSettings({ ...settings, general: { ...settings.general, email: e.target.value } })
              }
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>Office Address</label>
            <input
              type="text"
              value={settings.general?.address || ""}
              onChange={(e) =>
                setSettings({ ...settings, general: { ...settings.general, address: e.target.value } })
              }
              className={darkInputCls}
            />
          </div>
        </div>
      </AdminCard>

      <AdminCard title="Theme Colors" subtitle="Global brand accents applied across the website.">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SectionBgPicker
            label="Primary Color"
            value={settings.theme?.primaryColor}
            onChange={(val) => setSettings({ ...settings, theme: { ...settings.theme, primaryColor: val } })}
          />
          <SectionBgPicker
            label="Secondary Color"
            value={settings.theme?.secondaryColor}
            onChange={(val) => setSettings({ ...settings, theme: { ...settings.theme, secondaryColor: val } })}
          />
          <SectionBgPicker
            label="Accent Color"
            value={settings.theme?.accentColor}
            onChange={(val) => setSettings({ ...settings, theme: { ...settings.theme, accentColor: val } })}
          />
          <SectionBgPicker
            label="Background Color"
            value={settings.theme?.backgroundColor}
            onChange={(val) => setSettings({ ...settings, theme: { ...settings.theme, backgroundColor: val } })}
          />
        </div>
      </AdminCard>

      <AdminCard title="Header CTA Buttons" subtitle="Control the two action buttons on the right of your navbar.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={darkLabelCls}>Primary CTA Label</label>
            <input
              type="text"
              value={settings.header?.primaryCtaLabel || ""}
              onChange={(e) =>
                setSettings({ ...settings, header: { ...settings.header, primaryCtaLabel: e.target.value } })
              }
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>Primary CTA Link</label>
            <input
              type="text"
              value={settings.header?.primaryCtaHref || ""}
              onChange={(e) =>
                setSettings({ ...settings, header: { ...settings.header, primaryCtaHref: e.target.value } })
              }
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>Secondary CTA Label</label>
            <input
              type="text"
              value={settings.header?.secondaryCtaLabel || ""}
              onChange={(e) =>
                setSettings({ ...settings, header: { ...settings.header, secondaryCtaLabel: e.target.value } })
              }
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>Secondary CTA Link</label>
            <input
              type="text"
              value={settings.header?.secondaryCtaHref || ""}
              onChange={(e) =>
                setSettings({ ...settings, header: { ...settings.header, secondaryCtaHref: e.target.value } })
              }
              className={darkInputCls}
            />
          </div>
        </div>
      </AdminCard>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </form>
  );
}
