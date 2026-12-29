"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Save, ShieldCheck } from "lucide-react";
import { api } from "@/client/api";
import { formatDateTime } from "@/client/lib/utils";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";

export default function PaymentsSettingsPage() {
  const [settings, setSettings] = useState<any>({
    currency: "INR",
    successUrl: "/contact?payment=success",
    failureUrl: "/contact?payment=failed",
    notifyAdminOnPayment: true,
    razorpay: { enabled: false, mode: "test", keyId: "", keySecret: "", webhookSecret: "" },
    stripe: { enabled: false, mode: "test", publishableKey: "", secretKey: "", webhookSecret: "" },
  });
  const [transactions, setTransactions] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  useEffect(() => {
    api
      .get<{ settings: any; transactions: any[] }>("/api/admin/settings/payments")
      .then((res) => {
        setSettings({
          ...res.settings,
          razorpay: { ...res.settings.razorpay, keySecret: "", webhookSecret: "" },
          stripe: { ...res.settings.stripe, secretKey: "", webhookSecret: "" },
        });
        setTransactions(res.transactions || []);
      })
      .catch(() => toast("error", "Failed to load payment settings (check permissions)"));
  }, [toast]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/api/admin/settings/payments", settings);
      toast("success", "Payment gateway settings encrypted and saved!");
    } catch (err: any) {
      toast("error", err?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Payment Gateway Settings</h1>
        <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Secret keys & webhook secrets are encrypted with AES-256-GCM and never returned in API responses.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Razorpay */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">Razorpay Integration</h2>
            <div className="flex items-center gap-4">
              <select
                value={settings.razorpay?.mode || "test"}
                onChange={(e) => setSettings({ ...settings, razorpay: { ...settings.razorpay, mode: e.target.value } })}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold"
              >
                <option value="test">Test Mode</option>
                <option value="live">Live Mode</option>
              </select>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(settings.razorpay?.enabled)}
                  onChange={(e) => setSettings({ ...settings, razorpay: { ...settings.razorpay, enabled: e.target.checked } })}
                />
                Enabled
              </label>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Key ID (rzp_test_...)"
              value={settings.razorpay?.keyId || ""}
              onChange={(e) => setSettings({ ...settings, razorpay: { ...settings.razorpay, keyId: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="password"
              placeholder={settings.razorpay?.hasKeySecret ? "Secret saved (blank to keep)" : "Key Secret"}
              value={settings.razorpay?.keySecret || ""}
              onChange={(e) => setSettings({ ...settings, razorpay: { ...settings.razorpay, keySecret: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="password"
              placeholder={settings.razorpay?.hasWebhookSecret ? "Webhook saved (blank to keep)" : "Webhook Secret"}
              value={settings.razorpay?.webhookSecret || ""}
              onChange={(e) => setSettings({ ...settings, razorpay: { ...settings.razorpay, webhookSecret: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        {/* Stripe */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">Stripe Integration</h2>
            <div className="flex items-center gap-4">
              <select
                value={settings.stripe?.mode || "test"}
                onChange={(e) => setSettings({ ...settings, stripe: { ...settings.stripe, mode: e.target.value } })}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold"
              >
                <option value="test">Test Mode</option>
                <option value="live">Live Mode</option>
              </select>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(settings.stripe?.enabled)}
                  onChange={(e) => setSettings({ ...settings, stripe: { ...settings.stripe, enabled: e.target.checked } })}
                />
                Enabled
              </label>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Publishable Key (pk_test_...)"
              value={settings.stripe?.publishableKey || ""}
              onChange={(e) => setSettings({ ...settings, stripe: { ...settings.stripe, publishableKey: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="password"
              placeholder={settings.stripe?.hasSecretKey ? "Secret saved (blank to keep)" : "Secret Key"}
              value={settings.stripe?.secretKey || ""}
              onChange={(e) => setSettings({ ...settings, stripe: { ...settings.stripe, secretKey: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="password"
              placeholder={settings.stripe?.hasWebhookSecret ? "Webhook saved (blank to keep)" : "Webhook Secret"}
              value={settings.stripe?.webhookSecret || ""}
              onChange={(e) => setSettings({ ...settings, stripe: { ...settings.stripe, webhookSecret: e.target.value } })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Payment Settings"}
        </button>
      </form>

      {/* Transactions History */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">Transaction History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Transaction ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Gateway</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    No payment transactions recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="px-5 py-3 font-mono text-xs">{tx.transactionId}</td>
                    <td className="px-5 py-3">{tx.customerEmail || tx.customerName || "—"}</td>
                    <td className="px-5 py-3 font-bold">
                      {tx.currency} {tx.amount}
                    </td>
                    <td className="px-5 py-3 uppercase text-xs font-semibold">{tx.gateway}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold">
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">{formatDateTime(tx.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
