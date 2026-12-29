"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Save, Send, Mail } from "lucide-react";
import { api } from "@/client/api";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";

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
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Email & SMTP Settings</h1>
        <p className="text-sm text-slate-500">
          SMTP passwords are encrypted at rest (AES-256-GCM) and never exposed to the frontend.
        </p>
      </div>

      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Mail className="h-5 w-5 text-orange-500" /> SMTP Configuration
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(settings.enabled)}
              onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
            />
            Enable SMTP
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="text-xs font-bold uppercase text-slate-500">SMTP Host</label>
            <input
              type="text"
              value={settings.smtpHost || ""}
              onChange={(e) => setSettings({ ...settings, smtpHost: e.target.value })}
              placeholder="smtp.gmail.com"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase text-slate-500">Port</label>
            <input
              type="number"
              value={settings.smtpPort || 587}
              onChange={(e) => setSettings({ ...settings, smtpPort: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold uppercase text-slate-500">Username</label>
            <input
              type="text"
              value={settings.smtpUser || ""}
              onChange={(e) => setSettings({ ...settings, smtpUser: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase text-slate-500">
              Password {settings.hasPassword && <span className="text-emerald-600">(Saved)</span>}
            </label>
            <input
              type="password"
              value={settings.smtpPassword || ""}
              onChange={(e) => setSettings({ ...settings, smtpPassword: e.target.value })}
              placeholder={settings.hasPassword ? "Leave blank to keep existing" : "Enter SMTP password"}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase text-slate-500">Encryption</label>
            <select
              value={settings.encryption || "TLS"}
              onChange={(e) => setSettings({ ...settings, encryption: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
            >
              <option value="TLS">TLS</option>
              <option value="SSL">SSL</option>
              <option value="NONE">None</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold uppercase text-slate-500">Sender Name</label>
            <input
              type="text"
              value={settings.senderName || ""}
              onChange={(e) => setSettings({ ...settings, senderName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase text-slate-500">Sender Email</label>
            <input
              type="email"
              value={settings.senderEmail || ""}
              onChange={(e) => setSettings({ ...settings, senderEmail: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase text-slate-500">Reply-To Email</label>
            <input
              type="email"
              value={settings.replyToEmail || ""}
              onChange={(e) => setSettings({ ...settings, replyToEmail: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        {/* Templates */}
        {Array.isArray(settings.templates) && settings.templates.length > 0 && (
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
              Email Templates (supports {"{{name}}"}, {"{{email}}"}, {"{{source}}"}, {"{{message}}"})
            </h2>
            {settings.templates.map((t: any, idx: number) => (
              <div key={t.key} className="rounded-xl border border-slate-200 p-4 space-y-2 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{t.name}</span>
                  <label className="text-xs font-semibold text-slate-600 inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={Boolean(t.enabled)}
                      onChange={(e) => {
                        const next = [...settings.templates];
                        next[idx] = { ...next[idx], enabled: e.target.checked };
                        setSettings({ ...settings, templates: next });
                      }}
                    />
                    Enabled
                  </label>
                </div>
                <input
                  type="text"
                  value={t.subject}
                  onChange={(e) => {
                    const next = [...settings.templates];
                    next[idx] = { ...next[idx], subject: e.target.value };
                    setSettings({ ...settings, templates: next });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
                <textarea
                  rows={2}
                  value={t.body}
                  onChange={(e) => {
                    const next = [...settings.templates];
                    next[idx] = { ...next[idx], body: e.target.value };
                    setSettings({ ...settings, templates: next });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                />
              </div>
            ))}
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Email Settings"}
          </button>
        </div>
      </form>

      {/* Send Test Email */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">Verify SMTP Connection</h2>
        <p className="text-xs text-slate-500 mt-0.5">Save your settings above first, then send a real test email.</p>
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            value={testTo}
            onChange={(e) => setTestTo(e.target.value)}
            placeholder="recipient@example.com"
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-sm"
          />
          <button
            type="button"
            onClick={handleTestEmail}
            disabled={testing}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            <Send className="h-4 w-4" /> {testing ? "Sending..." : "Send Test Email"}
          </button>
        </div>
      </div>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
