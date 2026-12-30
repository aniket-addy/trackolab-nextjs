"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Save, ShieldCheck } from "lucide-react";
import { api } from "@/client/api";
import { formatDateTime } from "@/client/lib/utils";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";
import { AdminCard, darkInputCls, darkLabelCls } from "@/components/admin/AdminUI";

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white">Payment Gateway Settings</h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Secret keys & webhook secrets are AES-256-GCM encrypted and masked automatically.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <AdminCard
          title="Razorpay Integration"
          subtitle="Accept UPI, cards, netbanking & wallets in INR."
          action={
            <div className="flex items-center gap-3">
              <select
                value={settings.razorpay?.mode || "test"}
                onChange={(e) => setSettings({ ...settings, razorpay: { ...settings.razorpay, mode: e.target.value } })}
                className="rounded-lg border border-[#2A2D3A] bg-[#0B0C10] px-2.5 py-1 text-xs font-bold text-white"
              >
                <option value="test">Test Mode</option>
                <option value="live">Live Mode</option>
              </select>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.razorpay?.enabled)}
                  onChange={(e) => setSettings({ ...settings, razorpay: { ...settings.razorpay, enabled: e.target.checked } })}
                  className="h-4 w-4 accent-orange-500"
                />
                Enabled
              </label>
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={darkLabelCls}>Key ID</label>
              <input
                type="text"
                placeholder="rzp_test_..."
                value={settings.razorpay?.keyId || ""}
                onChange={(e) => setSettings({ ...settings, razorpay: { ...settings.razorpay, keyId: e.target.value } })}
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Key Secret</label>
              <input
                type="password"
                placeholder={settings.razorpay?.hasKeySecret ? "Saved (blank to keep)" : "Enter secret"}
                value={settings.razorpay?.keySecret || ""}
                onChange={(e) => setSettings({ ...settings, razorpay: { ...settings.razorpay, keySecret: e.target.value } })}
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Webhook Secret</label>
              <input
                type="password"
                placeholder={settings.razorpay?.hasWebhookSecret ? "Saved (blank to keep)" : "Webhook secret"}
                value={settings.razorpay?.webhookSecret || ""}
                onChange={(e) => setSettings({ ...settings, razorpay: { ...settings.razorpay, webhookSecret: e.target.value } })}
                className={darkInputCls}
              />
            </div>
          </div>
        </AdminCard>

        <AdminCard
          title="Stripe Integration"
          subtitle="Accept global cards & international subscriptions."
          action={
            <div className="flex items-center gap-3">
              <select
                value={settings.stripe?.mode || "test"}
                onChange={(e) => setSettings({ ...settings, stripe: { ...settings.stripe, mode: e.target.value } })}
                className="rounded-lg border border-[#2A2D3A] bg-[#0B0C10] px-2.5 py-1 text-xs font-bold text-white"
              >
                <option value="test">Test Mode</option>
                <option value="live">Live Mode</option>
              </select>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.stripe?.enabled)}
                  onChange={(e) => setSettings({ ...settings, stripe: { ...settings.stripe, enabled: e.target.checked } })}
                  className="h-4 w-4 accent-orange-500"
                />
                Enabled
              </label>
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={darkLabelCls}>Publishable Key</label>
              <input
                type="text"
                placeholder="pk_test_..."
                value={settings.stripe?.publishableKey || ""}
                onChange={(e) => setSettings({ ...settings, stripe: { ...settings.stripe, publishableKey: e.target.value } })}
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Secret Key</label>
              <input
                type="password"
                placeholder={settings.stripe?.hasSecretKey ? "Saved (blank to keep)" : "Enter secret"}
                value={settings.stripe?.secretKey || ""}
                onChange={(e) => setSettings({ ...settings, stripe: { ...settings.stripe, secretKey: e.target.value } })}
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Webhook Secret</label>
              <input
                type="password"
                placeholder={settings.stripe?.hasWebhookSecret ? "Saved (blank to keep)" : "Webhook secret"}
                value={settings.stripe?.webhookSecret || ""}
                onChange={(e) => setSettings({ ...settings, stripe: { ...settings.stripe, webhookSecret: e.target.value } })}
                className={darkInputCls}
              />
            </div>
          </div>
        </AdminCard>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Payment Settings"}
        </button>
      </form>

      <AdminCard title="Transaction History" subtitle="Live payment records from verified gateway operations.">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#22242E] text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-3 pr-4">Transaction ID</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Amount</th>
                <th className="py-3 pr-4">Gateway</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F212B]">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No payment transactions recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="py-3 pr-4 font-mono text-white">{tx.transactionId}</td>
                    <td className="py-3 pr-4 text-slate-300">{tx.customerEmail || tx.customerName || "—"}</td>
                    <td className="py-3 pr-4 font-bold text-orange-400">
                      {tx.currency} {tx.amount}
                    </td>
                    <td className="py-3 pr-4 uppercase font-semibold text-slate-400">{tx.gateway}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-3 text-slate-400">{formatDateTime(tx.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </AdminCard>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
