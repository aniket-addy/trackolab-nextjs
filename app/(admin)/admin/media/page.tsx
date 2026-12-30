"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Upload, Trash2, Copy, Image as ImageIcon } from "lucide-react";
import { api } from "@/client/api";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";

export default function MediaLibraryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ items: any[] }>("/api/admin/resource/media");
      setItems(res.items || []);
    } catch {
      toast("error", "Failed to load media library");
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "general");
      await api.post("/api/admin/media/upload", fd);
      toast("success", "Uploaded successfully!");
      load();
    } catch (err: any) {
      toast("error", err?.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this media file?")) return;
    try {
      await api.del(`/api/admin/resource/media/${id}`);
      toast("success", "Deleted");
      load();
    } catch {
      toast("error", "Delete failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white">Media Library</h2>
          <p className="text-xs text-slate-400">
            Upload images, videos, and PDFs (Cloudinary with local fallback).
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400 transition">
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading..." : "Upload File"}
          <input type="file" onChange={handleUpload} className="hidden" accept="image/*,video/*,application/pdf" />
        </label>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#2A2D3A] bg-[#101116] p-16 text-center text-slate-500">
          <ImageIcon className="mx-auto h-10 w-10 mb-3 opacity-50" />
          <p className="text-xs font-medium">No files uploaded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((m) => (
            <div key={m._id} className="overflow-hidden rounded-2xl border border-[#22242E] bg-[#101116]">
              <div className="aspect-square bg-[#0B0C10] flex items-center justify-center overflow-hidden">
                {m.mimeType?.startsWith("image/") ? (
                  <img src={m.url} alt={m.altText || m.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-[10px] font-bold uppercase text-slate-500">{m.mimeType}</span>
                )}
              </div>
              <div className="p-3 space-y-2">
                <p className="truncate text-xs font-bold text-white">{m.name}</p>
                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(m.url);
                      toast("success", "URL copied!");
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#2A2D3A] bg-[#0B0C10] px-2 py-1 text-[10px] font-bold text-slate-300 hover:border-orange-500/60 hover:text-orange-400 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m._id)}
                    className="p-1 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
