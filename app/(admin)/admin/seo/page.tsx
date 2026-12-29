"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api } from "@/client/api";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";

export default function SeoSettingsPage() {
  const [seo, setSeo] = useState<any>({});
  const [integrations, setIntegrations] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  useEffect(() => {
    Promise.all([
      api.get<{ settings: any }>("/api/admin/settings/global"),
      api.get<{ integrations: any }>("/api/admin/settings/integrations"),
    ])
      .then(([g, i]) => {
        setSeo(g.settings?.seo || {});
        setIntegrations(i.integrations || {});
      })
      .catch(() => toast("error", "Failed to load SEO settings"));
  }, [toast]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([
        api.put("/api/admin/settings/global", { seo }),
        api.put("/api/admin/settings/integrations", integrations),
      ]);
      toast("success", "SEO & tracking settings saved!");
    } catch (err: any) {
      toast("error", err?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">SEO & Marketing Integrations</h1>
        <p className="text-sm text-slate-500">
          Manage default metadata, robots.txt, GA4, GTM, Google Search Console, and Meta Pixel.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Default SEO Metadata</h2>
          <input
            type="text"
            placeholder="Default SEO Title"
            value={seo.defaultTitle || ""}
            onChange={(e) => setSeo({ ...seo, defaultTitle: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <textarea
            rows={3}
            placeholder="Default Meta Description"
            value={seo.defaultDescription || ""}
            onChange={(e) => setSeo({ ...seo, defaultDescription: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <textarea
            rows={4}
            placeholder="Robots.txt rules"
            value={seo.robotsTxt || ""}
            onChange={(e) => setSeo({ ...seo, robotsTxt: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Analytics & Ad Tracking IDs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="GA4 Measurement ID (G-XXXXXXXXXX)"
              value={integrations.ga4MeasurementId || ""}
              onChange={(e) => setIntegrations({ ...integrations, ga4MeasurementId: e.target.value })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="GTM Container ID (GTM-XXXXXXX)"
              value={integrations.gtmContainerId || ""}
              onChange={(e) => setIntegrations({ ...integrations, gtmContainerId: e.target.value })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Meta Pixel ID"
              value={integrations.metaPixelId || ""}
              onChange={(e) => setIntegrations({ ...integrations, metaPixelId: e.target.value })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Google Ads ID (AW-XXXXXXXXX)"
              value={integrations.googleAdsId || ""}
              onChange={(e) => setIntegrations({ ...integrations, googleAdsId: e.target.value })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="Google Search Console Verification Code"
            value={seo.searchConsoleVerification || ""}
            onChange={(e) => setSeo({ ...seo, searchConsoleVerification: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save SEO & Tracking"}
        </button>
      </form>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
