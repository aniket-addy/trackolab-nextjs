"use client";

import React, { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { api } from "@/client/api";

export function SectionBgPicker({
  label = "Section Background Color",
  value,
  onChange,
}: {
  label?: string;
  value?: string;
  onChange: (next: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#232530] bg-[#0B0C10] px-4 py-2.5">
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
        {label}
      </span>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value || "#0B0C10"}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-8 cursor-pointer rounded-lg border border-white/15 bg-transparent shrink-0"
        />
        <input
          type="text"
          value={value || ""}
          placeholder="Default"
          onChange={(e) => onChange(e.target.value)}
          className="w-24 rounded-lg border border-[#2A2D3A] bg-[#101116] px-2.5 py-1.5 font-mono text-xs text-white outline-none focus:border-orange-500"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-[11px] font-bold text-rose-400 hover:underline cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

export function BtnColorControl({
  label = "Button Colors",
  bgValue,
  textValue,
  onBgChange,
  onTextChange,
  defaultBg = "#F97316",
  defaultText = "#FFFFFF",
}: {
  label?: string;
  bgValue?: string;
  textValue?: string;
  onBgChange: (val: string) => void;
  onTextChange: (val: string) => void;
  defaultBg?: string;
  defaultText?: string;
}) {
  const hasAny = Boolean(bgValue || textValue);
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#232530] bg-[#0B0C10] px-3.5 py-2.5">
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 shrink-0">
        {label}
      </span>
      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 cursor-pointer">
        <span>BG</span>
        <input
          type="color"
          value={bgValue || defaultBg}
          onChange={(e) => onBgChange(e.target.value)}
          className="h-6 w-7 cursor-pointer rounded border border-white/15 bg-transparent"
        />
      </label>
      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 cursor-pointer">
        <span>Text</span>
        <input
          type="color"
          value={textValue || defaultText}
          onChange={(e) => onTextChange(e.target.value)}
          className="h-6 w-7 cursor-pointer rounded border border-white/15 bg-transparent"
        />
      </label>
      {hasAny && (
        <button
          type="button"
          onClick={() => {
            onBgChange("");
            onTextChange("");
          }}
          className="text-[11px] font-bold text-rose-400 hover:underline cursor-pointer"
        >
          Reset
        </button>
      )}
    </div>
  );
}

export function ImageUploadInput({
  label,
  value,
  onChange,
  folder = "general",
  placeholder = "Paste image URL or upload...",
}: {
  label: string;
  value?: string;
  onChange: (url: string) => void;
  folder?: string;
  placeholder?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await api.post<{ item: { url: string } }>("/api/admin/media/upload", fd);
      onChange(res.item.url);
    } catch (error: any) {
      setErr(error?.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        {value && (
          <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded-lg border border-[#2A2D3A] bg-[#0B0C10]">
            <img src={value} alt={label} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute right-0.5 top-0.5 rounded-full bg-black/75 p-0.5 text-white hover:bg-red-600 cursor-pointer"
              title="Clear image"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </div>
        )}
        <div className="flex flex-1 min-w-[180px] items-center gap-2">
          <input
            type="text"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="min-w-0 flex-1 rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-orange-500"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-500/10 px-3 py-2 text-xs font-bold text-orange-400 hover:bg-orange-500 hover:text-white transition cursor-pointer disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? "Uploading..." : "Upload"}</span>
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
      </div>
      {err && <p className="text-[11px] text-rose-400">{err}</p>}
    </div>
  );
}

export function AdminCard({
  title,
  subtitle,
  action,
  children,
}: {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#22242E] bg-[#101116] p-6 space-y-5">
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1F212B] pb-4">
          <div>
            {title && <h3 className="text-base font-extrabold text-white">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export const darkInputCls =
  "w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-orange-500";

export const darkLabelCls =
  "block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5";
