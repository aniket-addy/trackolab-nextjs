"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Shield } from "lucide-react";
import { api } from "@/client/api";
import { formatDateTime } from "@/client/lib/utils";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";

export default function UsersAdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("editor");
  const [creating, setCreating] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ items: any[] }>("/api/admin/users");
      setUsers(res.items || []);
    } catch {
      toast("error", "Failed to load admin users");
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post("/api/admin/users", { name, email, password, role });
      toast("success", "Admin user created!");
      setName("");
      setEmail("");
      setPassword("");
      load();
    } catch (err: any) {
      toast("error", err?.message || "Failed to create user");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Users & Roles (RBAC)</h1>
        <p className="text-sm text-slate-500">
          Permissions are enforced server-side on every API route.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-200 bg-white p-6 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
      >
        <input
          required
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          required
          type="password"
          minLength={8}
          placeholder="Password (min 8)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="super_admin">Super Admin</option>
          <option value="admin">Admin</option>
          <option value="editor">Editor</option>
          <option value="sales_manager">Sales Manager</option>
          <option value="viewer">Viewer</option>
        </select>
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white hover:bg-orange-600"
        >
          <Plus className="h-4 w-4" /> Add User
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">User</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Last Login</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="px-5 py-3.5">
                  <div className="font-bold text-slate-900">{u.name}</div>
                  <div className="text-xs text-slate-500">{u.email}</div>
                </td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-orange-700 uppercase">
                    <Shield className="h-3 w-3" /> {u.role.replace("_", " ")}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-xs font-semibold text-emerald-700">
                  {u.isActive ? "Active" : "Disabled"}
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-500">
                  {formatDateTime(u.lastLoginAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
