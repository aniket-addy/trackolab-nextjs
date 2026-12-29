"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, X, Save } from "lucide-react";
import { api } from "@/client/api";
import { slugifyClient } from "@/client/lib/utils";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";

export interface FieldDef {
  name: string;
  label: string;
  type: "text" | "textarea" | "select" | "number" | "checkbox" | "tags" | "json" | "color";
  required?: boolean;
  placeholder?: string;
  options?: Array<{ label: string; value: string }>;
  slugFrom?: string;
  defaultValue?: any;
}

export interface ColumnDef {
  key: string;
  label: string;
  render?: (item: any) => React.ReactNode;
}

export function ResourceManager({
  resource,
  title,
  subtitle,
  columns,
  fields,
  readOnly = false,
}: {
  resource: string;
  title: string;
  subtitle?: string;
  columns: ColumnDef[];
  fields: FieldDef[];
  readOnly?: boolean;
}) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ items: any[] }>(
        `/api/admin/resource/${resource}${search ? `?q=${encodeURIComponent(search)}` : ""}`
      );
      setItems(res.items || []);
    } catch (err: any) {
      pushToast("error", err?.message || `Failed to load ${title}`);
    } finally {
      setLoading(false);
    }
  }, [resource, search, title, pushToast]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  function openCreate() {
    const initial: Record<string, any> = {};
    for (const f of fields) {
      if (f.defaultValue !== undefined) initial[f.name] = f.defaultValue;
      else if (f.type === "checkbox") initial[f.name] = true;
      else if (f.type === "number") initial[f.name] = 0;
      else if (f.type === "tags") initial[f.name] = "";
      else if (f.type === "json") initial[f.name] = "[]";
      else initial[f.name] = "";
    }
    setEditing(null);
    setFormData(initial);
    setModalOpen(true);
  }

  function openEdit(item: any) {
    const initial: Record<string, any> = {};
    for (const f of fields) {
      const val = getNested(item, f.name);
      if (f.type === "tags") initial[f.name] = Array.isArray(val) ? val.join(", ") : "";
      else if (f.type === "json") initial[f.name] = JSON.stringify(val ?? [], null, 2);
      else initial[f.name] = val ?? "";
    }
    setEditing(item);
    setFormData(initial);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, any> = {};
      for (const f of fields) {
        let val = formData[f.name];
        if (f.type === "tags") {
          val = String(val || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        } else if (f.type === "number") {
          val = Number(val || 0);
        } else if (f.type === "json") {
          try {
            val = JSON.parse(String(val || "[]"));
          } catch {
            pushToast("error", `Invalid JSON in ${f.label}`);
            setSaving(false);
            return;
          }
        }
        setNested(payload, f.name, val);
      }

      if (editing) {
        await api.put(`/api/admin/resource/${resource}/${editing._id}`, payload);
        pushToast("success", "Updated successfully");
      } else {
        await api.post(`/api/admin/resource/${resource}`, payload);
        pushToast("success", "Created successfully");
      }
      setModalOpen(false);
      load();
    } catch (err: any) {
      pushToast("error", err?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.del(`/api/admin/resource/${resource}/${deleteTarget._id}`);
      pushToast("success", "Deleted successfully");
      setDeleteTarget(null);
      load();
    } catch (err: any) {
      pushToast("error", err?.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white">{title}</h2>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="rounded-xl border border-[#2A2D3A] bg-[#0B0C10] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
            />
          </div>
          {!readOnly && (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-orange-500/20 hover:bg-orange-400 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add New
            </button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#22242E] bg-[#101116]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#22242E] bg-[#0B0C10] text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="px-5 py-3.5">
                    {col.label}
                  </th>
                ))}
                {!readOnly && <th className="px-5 py-3.5 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F212B]">
              {loading ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-5 py-10 text-center text-xs text-slate-500">
                    Loading records...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-5 py-10 text-center text-xs text-slate-500">
                    No records found. Click &ldquo;Add New&rdquo; to create your first entry.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-white/[0.02]">
                    {columns.map((col) => (
                      <td key={col.key} className="px-5 py-3.5 text-xs text-slate-200">
                        {col.render ? col.render(item) : String(getNested(item, col.key) ?? "—")}
                      </td>
                    ))}
                    {!readOnly && (
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#2A2D3A] bg-[#0B0C10] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-orange-500/60 hover:text-orange-400 mr-2 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/20 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-3xl border border-[#262834] bg-[#101116] shadow-2xl flex flex-col">
            <div className="flex items-center justify-between border-b border-[#22242E] px-6 py-4">
              <h2 className="text-base font-extrabold text-white">
                {editing ? `Edit ${title}` : `New ${title}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-4 flex-1">
              {fields.map((f) => (
                <div key={f.name}>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    {f.label} {f.required && <span className="text-red-400">*</span>}
                  </label>
                  {f.type === "textarea" || f.type === "json" ? (
                    <textarea
                      rows={f.type === "json" ? 5 : 4}
                      required={f.required}
                      value={formData[f.name] ?? ""}
                      onChange={(e) => setFormData({ ...formData, [f.name]: e.target.value })}
                      placeholder={f.placeholder}
                      className={`w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3.5 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none ${
                        f.type === "json" ? "font-mono text-xs" : ""
                      }`}
                    />
                  ) : f.type === "select" ? (
                    <select
                      value={formData[f.name] ?? ""}
                      onChange={(e) => setFormData({ ...formData, [f.name]: e.target.value })}
                      className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3.5 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none"
                    >
                      {(f.options || []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : f.type === "checkbox" ? (
                    <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={Boolean(formData[f.name])}
                        onChange={(e) => setFormData({ ...formData, [f.name]: e.target.checked })}
                        className="h-4 w-4 rounded accent-orange-500"
                      />
                      Enabled / Active
                    </label>
                  ) : f.type === "color" ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={formData[f.name] || "#F97316"}
                        onChange={(e) => setFormData({ ...formData, [f.name]: e.target.value })}
                        className="h-10 w-14 rounded-lg border border-[#2A2D3A] bg-[#0B0C10] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={formData[f.name] ?? ""}
                        onChange={(e) => setFormData({ ...formData, [f.name]: e.target.value })}
                        className="flex-1 rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3.5 py-2 text-sm text-white"
                      />
                    </div>
                  ) : (
                    <input
                      type={f.type === "number" ? "number" : "text"}
                      required={f.required}
                      value={formData[f.name] ?? ""}
                      onChange={(e) => {
                        const next = { ...formData, [f.name]: e.target.value };
                        for (const other of fields) {
                          if (other.slugFrom === f.name && !editing) {
                            next[other.name] = slugifyClient(e.target.value);
                          }
                        }
                        setFormData(next);
                      }}
                      placeholder={f.placeholder}
                      className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3.5 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none"
                    />
                  )}
                </div>
              ))}
              <div className="flex items-center justify-end gap-3 border-t border-[#22242E] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#2A2D3A] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-6 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Record"
        message="This action cannot be undone. Are you sure you want to delete this item?"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}

function getNested(obj: any, path: string): any {
  return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

function setNested(obj: any, path: string, value: any): void {
  const parts = path.split(".");
  let curr = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!curr[parts[i]]) curr[parts[i]] = {};
    curr = curr[parts[i]];
  }
  curr[parts[parts.length - 1]] = value;
}
