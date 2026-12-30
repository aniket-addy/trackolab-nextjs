"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Save, Send, Mail } from "lucide-react";
import { api } from "@/client/api";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";
import { AdminCard, darkInputCls, darkLabelCls } from "@/components/admin/AdminUI";

export default function EmailSettingsPage() {
  const [settings, setSettings] = useState<any>({
    enabled: false,
    smtpHost: "",
    smtpPort: 587,
    smtpUser: "",
    smtpPassword: "",
    encryption: "TLS",
    senderName: "Trackolab",
    senderEmail: "",
    replyToEmail: "",
    templates: [],
  });
  const [testTo, setTestTo] = useState("");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  useEffect(() => {
    api
      .get<{ settings: any }>("/api/admin/settings/email")
      .then((res) => setSettings({ ...res.settings, smtpPassword: "" }))
      .catch(() => toast("error", "Failed to load email settings"));
  }, [toast]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/api/admin/settings/email", settings);
      toast("success", "SMTP settings encrypted and saved!");
      setSettings((s: any) => ({ ...s, smtpPassword: "", hasPassword: s.hasPassword || Boolean(s.smtpPassword) }));
    } catch (err: any) {
      toast("error", err?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleTestEmail() {
    if (!testTo.trim()) return;
    setTesting(true);
    try {
      await api.post("/api/admin/settings/email", { to: testTo.trim() });
      toast("success", `Test email sent successfully to ${testTo}!`);
    } catch (err: any) {
      toast("error", err?.message || "Test email failed");
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white">Email & SMTP Settings</h2>
          <p className="text-xs text-slate-400">
            SMTP passwords are encrypted at rest (AES-256-GCM) and never exposed to the frontend.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <AdminCard
          title="SMTP Server Configuration"
          subtitle="Used for lead alerts, demo confirmations, and password reset emails."
          action={
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(settings.enabled)}
                onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                className="h-4 w-4 accent-orange-500"
              />
              Enable SMTP
            </label>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className={darkLabelCls}>SMTP Host</label>
              <input
                type="text"
                value={settings.smtpHost || ""}
                onChange={(e) => setSettings({ ...settings, smtpHost: e.target.value })}
                placeholder="smtp.hostinger.com"
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Port</label>
              <input
                type="number"
                value={settings.smtpPort || 587}
                onChange={(e) => setSettings({ ...settings, smtpPort: Number(e.target.value) })}
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Username</label>
              <input
                type="text"
                value={settings.smtpUser || ""}
                onChange={(e) => setSettings({ ...settings, smtpUser: e.target.value })}
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>
                Password {settings.hasPassword && <span className="text-emerald-400">(Saved)</span>}
              </label>
              <input
                type="password"
                value={settings.smtpPassword || ""}
                onChange={(e) => setSettings({ ...settings, smtpPassword: e.target.value })}
                placeholder={settings.hasPassword ? "Leave blank to keep existing" : "Enter password"}
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Encryption</label>
              <select
                value={settings.encryption || "TLS"}
                onChange={(e) => setSettings({ ...settings, encryption: e.target.value })}
                className={darkInputCls}
              >
                <option value="TLS">TLS</option>
                <option value="SSL">SSL</option>
                <option value="NONE">None</option>
              </select>
            </div>
            <div>
              <label className={darkLabelCls}>Sender Name</label>
              <input
                type="text"
                value={settings.senderName || ""}
                onChange={(e) => setSettings({ ...settings, senderName: e.target.value })}
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Sender Email</label>
              <input
                type="email"
                value={settings.senderEmail || ""}
                onChange={(e) => setSettings({ ...settings, senderEmail: e.target.value })}
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Reply-To Email</label>
              <input
                type="email"
                value={settings.replyToEmail || ""}
                onChange={(e) => setSettings({ ...settings, replyToEmail: e.target.value })}
                className={darkInputCls}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Email Settings"}
          </button>
        </AdminCard>
      </form>

      <AdminCard title="Send Test Email" subtitle="Save your SMTP settings first, then verify live delivery.">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="email"
              value={testTo}
              onChange={(e) => setTestTo(e.target.value)}
              placeholder="recipient@example.com"
              className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C10] pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-orange-500"
            />
          </div>
          <button
            type="button"
            onClick={handleTestEmail}
            disabled={testing}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-950 hover:bg-orange-400 hover:text-white transition disabled:opacity-60 cursor-pointer"
          >
            <Send className="h-4 w-4" /> {testing ? "Sending..." : "Send Test"}
          </button>
        </div>
      </AdminCard>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
