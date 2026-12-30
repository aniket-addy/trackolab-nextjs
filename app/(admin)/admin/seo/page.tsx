"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Save, ExternalLink } from "lucide-react";
import { api } from "@/client/api";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";
import { AdminCard, darkInputCls, darkLabelCls } from "@/components/admin/AdminUI";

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
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white">SEO & Marketing Tracking</h2>
          <p className="text-xs text-slate-400">
            Default metadata, robots.txt, GA4, GTM, Google Search Console, and Meta Pixel.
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

      <AdminCard title="Auto-Generated SEO Files" subtitle="Updated dynamically from MongoDB content.">
        <div className="flex flex-wrap gap-3">
          {[
            { label: "sitemap.xml", href: "/sitemap.xml" },
            { label: "robots.txt", href: "/robots.txt" },
          ].map((f) => (
            <a
              key={f.href}
              href={f.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-4 py-2 text-xs font-bold text-orange-400 hover:border-orange-500/60"
            >
              {f.label} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ))}
        </div>
      </AdminCard>

      <AdminCard title="Default SEO Metadata" subtitle="Fallback title, description, and crawler rules.">
        <div>
          <label className={darkLabelCls}>Default SEO Title</label>
          <input
            type="text"
            value={seo.defaultTitle || ""}
            onChange={(e) => setSeo({ ...seo, defaultTitle: e.target.value })}
            className={darkInputCls}
          />
        </div>
        <div>
          <label className={darkLabelCls}>Default Meta Description</label>
          <textarea
            rows={3}
            value={seo.defaultDescription || ""}
            onChange={(e) => setSeo({ ...seo, defaultDescription: e.target.value })}
            className={darkInputCls}
          />
        </div>
        <div>
          <label className={darkLabelCls}>Robots.txt</label>
          <textarea
            rows={4}
            value={seo.robotsTxt || ""}
            onChange={(e) => setSeo({ ...seo, robotsTxt: e.target.value })}
            className={`${darkInputCls} font-mono text-xs`}
          />
        </div>
      </AdminCard>

      <AdminCard title="Analytics & Ad Pixels" subtitle="Enabled automatically only when a valid ID is saved.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={darkLabelCls}>GA4 Measurement ID</label>
            <input
              type="text"
              placeholder="G-XXXXXXXXXX"
              value={integrations.ga4MeasurementId || ""}
              onChange={(e) => setIntegrations({ ...integrations, ga4MeasurementId: e.target.value })}
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>GTM Container ID</label>
            <input
              type="text"
              placeholder="GTM-XXXXXXX"
              value={integrations.gtmContainerId || ""}
              onChange={(e) => setIntegrations({ ...integrations, gtmContainerId: e.target.value })}
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>Meta Pixel ID</label>
            <input
              type="text"
              value={integrations.metaPixelId || ""}
              onChange={(e) => setIntegrations({ ...integrations, metaPixelId: e.target.value })}
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>Google Ads ID</label>
            <input
              type="text"
              placeholder="AW-XXXXXXXXX"
              value={integrations.googleAdsId || ""}
              onChange={(e) => setIntegrations({ ...integrations, googleAdsId: e.target.value })}
              className={darkInputCls}
            />
          </div>
        </div>
        <div>
          <label className={darkLabelCls}>Google Search Console Verification Code</label>
          <input
            type="text"
            value={seo.searchConsoleVerification || ""}
            onChange={(e) => setSeo({ ...seo, searchConsoleVerification: e.target.value })}
            className={darkInputCls}
          />
        </div>
      </AdminCard>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </form>
  );
}
