"use client";

import React, { useCallback, useEffect, useState } from "react";
import { api } from "@/client/api";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";
import {
  AdminCard,
  BtnColorControl,
  ImageUploadInput,
  darkInputCls,
  darkLabelCls,
} from "@/components/admin/AdminUI";
import type { BannerItem } from "@/client/types";

const BANNER_THEMES = [
  { key: "sky", label: "Sky", from: "#BAE6FD", to: "#E0F2FE", bg: "#E0F2FE", text: "#0F172A" },
  { key: "white", label: "White", from: "#FFFFFF", to: "#F8FAFC", bg: "#FFFFFF", text: "#0F172A" },
  { key: "black", label: "Black", from: "#0A0A0D", to: "#18181B", bg: "#09090B", text: "#FFFFFF" },
  { key: "orange", label: "Orange", from: "#F97316", to: "#FB923C", bg: "#F97316", text: "#FFFFFF" },
  { key: "royal", label: "Royal", from: "#0284C7", to: "#2563EB", bg: "#0369A1", text: "#FFFFFF" },
  { key: "dark", label: "Dark", from: "#050A18", to: "#0F172A", bg: "#050A18", text: "#FFFFFF" },
  { key: "emerald", label: "Emerald", from: "#059669", to: "#0891B2", bg: "#047857", text: "#FFFFFF" },
  { key: "purple", label: "Purple", from: "#7C3AED", to: "#C026D3", bg: "#6D28D9", text: "#FFFFFF" },
  { key: "rose", label: "Rose", from: "#E11D48", to: "#F97316", bg: "#BE123C", text: "#FFFFFF" },
  { key: "gold", label: "Gold", from: "#D97706", to: "#FACC15", bg: "#B45309", text: "#0F172A" },
  { key: "indigo", label: "Indigo", from: "#312E81", to: "#0EA5E9", bg: "#1E1B4B", text: "#FFFFFF" },
  { key: "warm", label: "Warm", from: "#FFF7ED", to: "#FFFFFF", bg: "#FFFFFF", text: "#0F172A" },
];

const DEFAULT_DECK = [
  {
    key: "hrms",
    tag: "Product 02",
    title: "Trackolab HRMS",
    description: "Manage employees, attendance, leave tracking & payroll-ready reports.",
    metric: "98.2%",
    metricLabel: "Attendance Sync · -60% Admin Time",
    image: "/images/trackolab-hrms.webp",
    buttonText: "Explore HRMS",
    buttonHref: "/products/hrms-software",
  },
  {
    key: "crm",
    tag: "Product 01",
    title: "Trackolab CRM",
    description: "Manage leads, track sales, automate follow-ups & close deals faster.",
    metric: "₹18.4L",
    metricLabel: "Active Pipeline · +38% Conversion",
    image: "/images/trackolab-crm.jpg",
    buttonText: "Explore CRM",
    buttonHref: "/products/crm-software",
  },
  {
    key: "web",
    tag: "Custom Service",
    title: "Custom Websites & Apps",
    description: "Fast Next.js websites, e-commerce stores & business automation solutions.",
    metric: "99+",
    metricLabel: "Performance & SEO Architecture",
    image: "",
    buttonText: "Build Yours",
    buttonHref: "/services/business-website-development",
  },
];

export default function BannersAdminPage() {
  const [banner, setBanner] = useState<Partial<BannerItem> & { deckCards?: any[] }>({
    title: "OUR DIGITAL PRODUCTS CRM & HRMS",
    description: "From CRM & HRMS platforms to custom web engineering and growth marketing.",
    desktopImage: "",
    backgroundImage: "",
    backgroundColor: "#FFFFFF",
    gradientFrom: "#FFF7ED",
    gradientTo: "#FFFFFF",
    textColor: "#0F172A",
    buttons: [
      { label: "Book a Demo", href: "/contact?type=demo", bgColor: "#F97316", textColor: "#FFFFFF", variant: "primary", enabled: true },
      { label: "Explore Products", href: "/products", bgColor: "#FFFFFF", textColor: "#0F172A", variant: "secondary", enabled: true },
    ],
    deckCards: DEFAULT_DECK,
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  useEffect(() => {
    api
      .get<{ items: BannerItem[] }>("/api/admin/resource/banners")
      .then((res) => {
        if (res.items?.length > 0) {
          const b = res.items[0] as any;
          setEditingId(b._id);
          setBanner({
            ...b,
            buttons:
              b.buttons?.length >= 2
                ? b.buttons
                : [
                    b.buttons?.[0] || { label: "Book a Demo", href: "/contact?type=demo", bgColor: "#F97316", textColor: "#FFFFFF", variant: "primary", enabled: true },
                    b.buttons?.[1] || { label: "Explore Products", href: "/products", bgColor: "#FFFFFF", textColor: "#0F172A", variant: "secondary", enabled: true },
                  ],
            deckCards: Array.isArray(b.deckCards) && b.deckCards.length === 3 ? b.deckCards : DEFAULT_DECK,
          });
        }
      })
      .catch(() => toast("error", "Failed to load hero banner"));
  }, [toast]);

  async function handleSave() {
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/api/admin/resource/banners/${editingId}`, banner);
      } else {
        const res = await api.post<{ item: BannerItem }>("/api/admin/resource/banners", banner);
        setEditingId(res.item._id);
      }
      toast("success", "Hero Banner saved!");
    } catch (err: any) {
      toast("error", err?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function updateBtn(idx: number, patch: Record<string, any>) {
    const next = [...(banner.buttons || [])];
    next[idx] = { ...next[idx], ...patch };
    setBanner({ ...banner, buttons: next });
  }

  function updateDeck(idx: number, patch: Record<string, any>) {
    const next = [...(banner.deckCards || DEFAULT_DECK)];
    next[idx] = { ...next[idx], ...patch };
    setBanner({ ...banner, deckCards: next });
  }

  const btn0 = banner.buttons?.[0] || { label: "Book a Demo", href: "/contact?type=demo", bgColor: "#F97316", textColor: "#FFFFFF" };
  const btn1 = banner.buttons?.[1] || { label: "Explore Products", href: "/products", bgColor: "#FFFFFF", textColor: "#0F172A" };
  const deck = banner.deckCards || DEFAULT_DECK;

  return (
    <div className="space-y-6">
      {/* Main Hero Banner Content & Theme Card (Exact Screenshot 2 Style) */}
      <AdminCard
        title="Hero Banner Content & Image"
        subtitle="Update headline, CTA buttons, color theme swatches, and hero image."
        action={
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-full bg-orange-500 px-6 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-orange-500/20 hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving..." : "Save Hero"}
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label className={darkLabelCls}>Heading</label>
              <input
                type="text"
                value={banner.title || ""}
                onChange={(e) => setBanner({ ...banner, title: e.target.value })}
                className={darkInputCls}
              />
            </div>

            <div>
              <label className={darkLabelCls}>Subheading</label>
              <textarea
                rows={3}
                value={banner.description || ""}
                onChange={(e) => setBanner({ ...banner, description: e.target.value })}
                className={darkInputCls}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={darkLabelCls}>Primary Button</label>
                <input
                  type="text"
                  value={btn0.label}
                  onChange={(e) => updateBtn(0, { label: e.target.value })}
                  className={darkInputCls}
                />
              </div>
              <div>
                <label className={darkLabelCls}>Primary Link</label>
                <input
                  type="text"
                  value={btn0.href}
                  onChange={(e) => updateBtn(0, { href: e.target.value })}
                  className={darkInputCls}
                />
              </div>
              <div>
                <label className={darkLabelCls}>Secondary Button</label>
                <input
                  type="text"
                  value={btn1.label}
                  onChange={(e) => updateBtn(1, { label: e.target.value })}
                  className={darkInputCls}
                />
              </div>
              <div>
                <label className={darkLabelCls}>Secondary Link</label>
                <input
                  type="text"
                  value={btn1.href}
                  onChange={(e) => updateBtn(1, { href: e.target.value })}
                  className={darkInputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <BtnColorControl
                label="Primary Btn"
                bgValue={btn0.bgColor}
                textValue={btn0.textColor}
                onBgChange={(val) => updateBtn(0, { bgColor: val })}
                onTextChange={(val) => updateBtn(0, { textColor: val })}
              />
              <BtnColorControl
                label="Secondary Btn"
                bgValue={btn1.bgColor}
                textValue={btn1.textColor}
                defaultBg="#FFFFFF"
                defaultText="#0F172A"
                onBgChange={(val) => updateBtn(1, { bgColor: val })}
                onTextChange={(val) => updateBtn(1, { textColor: val })}
              />
            </div>
          </div>

          {/* Right Image Preview + Upload */}
          <div className="lg:col-span-5 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[#2A2D3A] bg-[#0B0C10] aspect-[16/10] flex items-center justify-center">
              {banner.desktopImage ? (
                <img
                  src={banner.desktopImage}
                  alt="Hero preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-center p-6">
                  <p className="text-xs font-bold text-slate-400">3-Card Interactive Deck Active</p>
                  <p className="mt-1 text-[11px] text-slate-600">
                    Upload an image here to replace the 3-card deck, or edit the cards below.
                  </p>
                </div>
              )}
            </div>
            <ImageUploadInput
              label="Hero Image (Upload or URL)"
              value={banner.desktopImage}
              folder="banners"
              onChange={(url) => setBanner({ ...banner, desktopImage: url })}
            />
            <ImageUploadInput
              label="Banner Background Image (Optional)"
              value={banner.backgroundImage}
              folder="banners"
              onChange={(url) => setBanner({ ...banner, backgroundImage: url })}
            />
          </div>
        </div>

        {/* 12 Banner Color / Gradient Theme Swatches (Exact Screenshot 2 Grid!) */}
        <div className="border-t border-[#1F212B] pt-5 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
            Banner Color / Gradient Theme
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            {BANNER_THEMES.map((t) => {
              const selected =
                banner.gradientFrom?.toLowerCase() === t.from.toLowerCase() &&
                banner.gradientTo?.toLowerCase() === t.to.toLowerCase();
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() =>
                    setBanner({
                      ...banner,
                      gradientFrom: t.from,
                      gradientTo: t.to,
                      backgroundColor: t.bg,
                      textColor: t.text,
                    })
                  }
                  className={`rounded-xl border p-2 text-center transition cursor-pointer ${
                    selected
                      ? "border-orange-500 ring-2 ring-orange-500/30 bg-[#14161D]"
                      : "border-[#232530] bg-[#0B0C10] hover:border-[#3A3E4F]"
                  }`}
                >
                  <div
                    className="h-7 w-full rounded-lg border border-white/10"
                    style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})` }}
                  />
                  <span className="mt-1.5 block text-[10px] font-bold text-slate-300">
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </AdminCard>

      {/* Hero 3-Card Deck Editor — Image + Heading + Button */}
      <AdminCard
        title="Hero Showcase Cards (Image, Heading & Button)"
        subtitle="Upload an image and set the heading, button text & link for each of the 3 deck cards."
      >
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          {deck.map((card, i) => (
            <div
              key={card.key || i}
              className="min-w-0 overflow-hidden rounded-2xl border border-[#232530] bg-[#0B0C10] p-4 space-y-3"
            >
              <div className="relative overflow-hidden rounded-xl border border-[#1F212B] bg-[#13141B] h-44 flex items-center justify-center">
                {card.image ? (
                  <>
                    <img
                      src={card.image}
                      alt={card.title || card.buttonText || `Card ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-transparent" />
                  </>
                ) : (
                  <span className="text-[11px] font-bold text-slate-500">Card 0{i + 1} Image</span>
                )}
                <div className="pointer-events-none absolute bottom-2.5 inset-x-3 space-y-1.5">
                  {card.title && (
                    <div className="truncate text-xs font-extrabold text-white drop-shadow">
                      {card.title}
                    </div>
                  )}
                  <span className="flex items-center justify-between rounded-lg border border-white/25 bg-white/15 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
                    <span className="truncate">{card.buttonText || "Explore"}</span>
                    <span className="shrink-0 ml-2">→</span>
                  </span>
                </div>
              </div>
              <div>
                <label className={darkLabelCls}>Heading</label>
                <input
                  type="text"
                  value={card.title || ""}
                  placeholder={DEFAULT_DECK[i]?.title || ""}
                  onChange={(e) => updateDeck(i, { title: e.target.value })}
                  className={darkInputCls}
                />
              </div>
              <ImageUploadInput
                label={`Card 0${i + 1} Image`}
                value={card.image}
                folder="banners"
                onChange={(url) => updateDeck(i, { image: url })}
              />
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
                <div>
                  <label className={darkLabelCls}>Button Text</label>
                  <input
                    type="text"
                    value={card.buttonText || ""}
                    placeholder={DEFAULT_DECK[i]?.buttonText || ""}
                    onChange={(e) => updateDeck(i, { buttonText: e.target.value })}
                    className={darkInputCls}
                  />
                </div>
                <div>
                  <label className={darkLabelCls}>Link (URL)</label>
                  <input
                    type="text"
                    value={card.buttonHref || ""}
                    placeholder={DEFAULT_DECK[i]?.buttonHref || ""}
                    onChange={(e) => updateDeck(i, { buttonHref: e.target.value })}
                    className={darkInputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
