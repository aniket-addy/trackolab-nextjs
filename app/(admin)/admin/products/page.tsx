"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { api } from "@/client/api";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";
import {
  AdminCard,
  ImageUploadInput,
  SectionBgPicker,
  darkInputCls,
  darkLabelCls,
} from "@/components/admin/AdminUI";

const BANNER_THEMES = [
  { key: "sky", label: "Sky", from: "#BAE6FD", mid: "#E0F2FE", to: "#F0F9FF", text: "#0F172A" },
  { key: "white", label: "White", from: "#FFFFFF", mid: "#F8FAFC", to: "#FFFFFF", text: "#0F172A" },
  { key: "black", label: "Black", from: "#09090B", mid: "#18181B", to: "#09090B", text: "#FFFFFF" },
  { key: "orange", label: "Orange", from: "#EA580C", mid: "#F97316", to: "#FB923C", text: "#FFFFFF" },
  { key: "royal", label: "Royal", from: "#0284C7", mid: "#2563EB", to: "#1D4ED8", text: "#FFFFFF" },
  { key: "dark", label: "Dark", from: "#050A18", mid: "#0F172A", to: "#020617", text: "#FFFFFF" },
  { key: "emerald", label: "Emerald", from: "#047857", mid: "#059669", to: "#0891B2", text: "#FFFFFF" },
  { key: "purple", label: "Purple", from: "#6D28D9", mid: "#7C3AED", to: "#C026D3", text: "#FFFFFF" },
  { key: "rose", label: "Rose", from: "#BE123C", mid: "#E11D48", to: "#F97316", text: "#FFFFFF" },
  { key: "gold", label: "Gold", from: "#B45309", mid: "#D97706", to: "#FACC15", text: "#0F172A" },
  { key: "indigo", label: "Indigo", from: "#1E1B4B", mid: "#312E81", to: "#0EA5E9", text: "#FFFFFF" },
  { key: "rainbow", label: "Rainbow", from: "#7C3AED", mid: "#0EA5E9", to: "#10B981", text: "#FFFFFF" },
];

const DEFAULT_BENEFITS = [
  { title: "Fast Deployment", description: "Go live in days instead of months with ready-to-use modules." },
  { title: "100% Customizable", description: "Tailored branding, workflows, and fields for your business." },
  { title: "Clean Architecture", description: "Modern Next.js & cloud architecture with full scalability." },
  { title: "24/7 Support", description: "Dedicated onboarding, updates, and technical assistance." },
];

export default function ProductsPageManager() {
  const [pageId, setPageId] = useState<string>("");
  const [heroEnabled, setHeroEnabled] = useState(true);
  const [heading, setHeading] = useState("Smart CRM & HRMS Built for Growing Teams");
  const [subheading, setSubheading] = useState(
    "Two purpose-built platforms — Trackolab CRM for faster sales and Trackolab HRMS for effortless people operations."
  );
  const [ctaText, setCtaText] = useState("Request Live Demo");
  const [ctaUrl, setCtaUrl] = useState("/contact?type=demo");
  const [gradFrom, setGradFrom] = useState("#F8FAFC");
  const [gradMid, setGradMid] = useState("#FFFFFF");
  const [gradTo, setGradTo] = useState("#FFFFFF");
  const [heroTextColor, setHeroTextColor] = useState("#0F172A");
  const [heroBgImage, setHeroBgImage] = useState("");
  const [pageBgColor, setPageBgColor] = useState("#FFFFFF");
  const [custom1, setCustom1] = useState("#0F172A");
  const [custom2, setCustom2] = useState("#2563EB");
  const [custom3, setCustom3] = useState("#06B6D4");

  const [metaTitle, setMetaTitle] = useState("");
  const [metaKeywords, setMetaKeywords] = useState("");
  const [metaDescription, setMetaDescription] = useState("");

  const [products, setProducts] = useState<any[]>([]);
  const [benefits, setBenefits] = useState<{ title: string; description: string }[]>(DEFAULT_BENEFITS);
  const [faqs, setFaqs] = useState<{ title: string; description: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  useEffect(() => {
    // Load products
    api
      .get<{ items: any[] }>("/api/admin/resource/products")
      .then((res) => setProducts(res.items || []))
      .catch(() => toast("error", "Failed to load products"));

    // Load or locate the `products` CMS page
    api
      .get<{ items: any[] }>("/api/admin/resource/pages")
      .then(async (res) => {
        const prodPage = (res.items || []).find((p) => p.slug === "products");
        if (!prodPage) return;
        setPageId(prodPage._id);
        setMetaTitle(prodPage.seo?.title || "");
        setMetaDescription(prodPage.seo?.description || "");

        const secRes = await api.get<{ sections: any[] }>(`/api/admin/pages/${prodPage._id}/sections`);
        const secs = secRes.sections || [];
        const hero = secs.find((s) => s.type === "hero");
        const why = secs.find((s) => s.type === "why_choose");
        const faq = secs.find((s) => s.type === "faq");

        if (hero) {
          setHeroEnabled(hero.enabled !== false);
          if (hero.title) setHeading(hero.title);
          if (hero.description !== undefined) setSubheading(hero.description);
          if (hero.buttons?.[0]?.label) setCtaText(hero.buttons[0].label);
          if (hero.buttons?.[0]?.href) setCtaUrl(hero.buttons[0].href);
          if (hero.image) setHeroBgImage(hero.image);
          if (hero.backgroundColor) setPageBgColor(hero.backgroundColor);
          if (hero.textColor) setHeroTextColor(hero.textColor);
          if (hero.metadata?.gradientFrom) setGradFrom(hero.metadata.gradientFrom);
          if (hero.metadata?.gradientMid) setGradMid(hero.metadata.gradientMid);
          if (hero.metadata?.gradientTo) setGradTo(hero.metadata.gradientTo);
          if (hero.metadata?.metaKeywords) setMetaKeywords(hero.metadata.metaKeywords);
        }
        if (why?.cards?.length) {
          setBenefits(why.cards.slice(0, 4).map((c: any) => ({ title: c.title || "", description: c.description || "" })));
        }
        if (faq?.cards?.length) {
          setFaqs(faq.cards.map((c: any) => ({ title: c.title || "", description: c.description || "" })));
        }
      })
      .catch(() => {});
  }, [toast]);

  async function ensureProductsPage(): Promise<string> {
    if (pageId) {
      await api.put(`/api/admin/resource/pages/${pageId}`, {
        title: "Products",
        slug: "products",
        status: "published",
        seo: { title: metaTitle, description: metaDescription },
      });
      return pageId;
    }
    const created = await api.post<{ item: any }>("/api/admin/resource/pages", {
      title: "Products",
      slug: "products",
      status: "published",
      seo: { title: metaTitle, description: metaDescription },
    });
    const newId = created.item._id;
    setPageId(newId);
    return newId;
  }

  async function handleSaveAll() {
    setSaving(true);
    try {
      const pid = await ensureProductsPage();
      await api.put(`/api/admin/pages/${pid}/sections`, {
        sections: [
          {
            type: "hero",
            title: heading,
            description: subheading,
            image: heroBgImage,
            backgroundColor: pageBgColor,
            textColor: heroTextColor,
            enabled: heroEnabled,
            buttons: [{ label: ctaText, href: ctaUrl, variant: "primary", enabled: true }],
            metadata: {
              gradientFrom: gradFrom,
              gradientMid: gradMid,
              gradientTo: gradTo,
              metaKeywords,
            },
          },
          {
            type: "why_choose",
            title: "Why Choose Trackolab",
            enabled: true,
            cards: benefits,
          },
          {
            type: "faq",
            title: "Frequently Asked Questions",
            enabled: true,
            cards: faqs,
          },
        ],
      });

      for (let i = 0; i < products.length; i++) {
        const p = products[i];
        await api.put(`/api/admin/resource/products/${p._id}`, {
          name: p.name,
          category: p.category || "Software Product",
          tagline: p.tagline || "",
          description: p.description || "",
          shortDescription: p.shortDescription || p.description || "",
          heroImage: p.heroImage || "",
          ctaLabel: p.ctaLabel || "Book Free Demo",
          ctaHref: p.ctaHref || `/contact?type=demo&product=${p.slug}`,
          features: p.features || [],
          benefits: p.benefits || [],
          status: p.status || "published",
          order: i + 1,
        });
      }
      toast("success", "Products Page saved & live!");
    } catch (err: any) {
      toast("error", err?.message || "Failed to save Products Page");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddProduct() {
    setSaving(true);
    try {
      const nextNum = products.length + 1;
      const slug = `trackolab-product-${Date.now().toString(36)}`;
      const res = await api.post<{ item: any }>("/api/admin/resource/products", {
        name: `New Product ${nextNum}`,
        slug,
        category: "Software Module",
        tagline: "",
        description: "Describe what this product helps businesses achieve.",
        shortDescription: "Describe what this product helps businesses achieve.",
        heroImage: "",
        ctaLabel: "Request Demo",
        ctaHref: `/contact?type=demo&product=${slug}`,
        features: [
          { title: "Feature 1", description: "Short description of feature 1." },
          { title: "Feature 2", description: "Short description of feature 2." },
          { title: "Feature 3", description: "Short description of feature 3." },
          { title: "Feature 4", description: "Short description of feature 4." },
        ],
        status: "published",
        order: nextNum,
      });
      setProducts((prev) => [...prev, res.item]);
      toast("success", "New product added!");
    } catch (err: any) {
      toast("error", err?.message || "Failed to add product");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveProduct(id: string, name: string) {
    if (!window.confirm(`Remove "${name}"?`)) return;
    try {
      await api.del(`/api/admin/resource/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast("success", "Product removed.");
    } catch (err: any) {
      toast("error", err?.message || "Failed to remove product");
    }
  }

  function updateProduct(idx: number, patch: Record<string, any>) {
    setProducts((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], ...patch };
      return copy;
    });
  }

  function updateFeature(prodIdx: number, featIdx: number, patch: Record<string, any>) {
    setProducts((prev) => {
      const copy = [...prev];
      const feats = [...(copy[prodIdx].features || [])];
      feats[featIdx] = { ...(feats[featIdx] || { title: "", description: "" }), ...patch };
      copy[prodIdx] = { ...copy[prodIdx], features: feats };
      return copy;
    });
  }

  const SaveBar = (
    <div className="flex flex-wrap items-center gap-2.5">
      <Link
        href="/products"
        target="_blank"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2D3A] bg-[#0B0C10] px-4 py-2 text-xs font-bold text-slate-200 hover:border-orange-500/60 hover:text-orange-400"
      >
        Open Page <ExternalLink className="h-3.5 w-3.5" />
      </Link>
      <button
        type="button"
        onClick={handleAddProduct}
        disabled={saving}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2D3A] bg-[#0B0C10] px-4 py-2 text-xs font-bold text-white hover:border-orange-500/60 cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" /> Add New Product
      </button>
      <button
        type="button"
        onClick={handleSaveAll}
        disabled={saving}
        className="rounded-full bg-orange-500 px-6 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-orange-500/20 hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
      >
        {saving ? "Saving..." : "Save Products Page"}
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <AdminCard
        title="Products Page Manager"
        subtitle="Manage the Products page hero banner, product cards (add/edit/remove), modules, benefits, and FAQs."
        action={SaveBar}
      >
        <div className="hidden" />
      </AdminCard>

      {/* Banner / Hero Section */}
      <AdminCard
        title="Banner / Hero Section"
        subtitle="Customize the top banner of /products."
        action={
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={heroEnabled}
              onChange={(e) => setHeroEnabled(e.target.checked)}
              className="h-4 w-4 accent-orange-500"
            />
            Enabled
          </label>
        }
      >
        <div>
          <label className={darkLabelCls}>Heading</label>
          <input
            type="text"
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
            className={darkInputCls}
          />
        </div>

        <div>
          <label className={darkLabelCls}>Subheading</label>
          <textarea
            rows={2}
            value={subheading}
            onChange={(e) => setSubheading(e.target.value)}
            className={darkInputCls}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={darkLabelCls}>CTA Button Text</label>
            <input
              type="text"
              value={ctaText}
              onChange={(e) => setCtaText(e.target.value)}
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>CTA Button URL</label>
            <input
              type="text"
              value={ctaUrl}
              onChange={(e) => setCtaUrl(e.target.value)}
              className={darkInputCls}
            />
          </div>
        </div>

        {/* 12 Banner Color Theme Swatches */}
        <div className="space-y-2.5 pt-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
            Banner Color Theme
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            {BANNER_THEMES.map((t) => {
              const selected =
                gradFrom.toLowerCase() === t.from.toLowerCase() &&
                gradTo.toLowerCase() === t.to.toLowerCase();
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setGradFrom(t.from);
                    setGradMid(t.mid);
                    setGradTo(t.to);
                    setHeroTextColor(t.text);
                  }}
                  className={`rounded-xl border p-2 text-center transition cursor-pointer ${
                    selected
                      ? "border-orange-500 ring-2 ring-orange-500/30 bg-[#14161D]"
                      : "border-[#232530] bg-[#0B0C10] hover:border-[#3A3E4F]"
                  }`}
                >
                  <div
                    className="h-7 w-full rounded-lg border border-white/10"
                    style={{ background: `linear-gradient(135deg, ${t.from}, ${t.mid}, ${t.to})` }}
                  />
                  <span className="mt-1.5 block text-[10px] font-bold text-slate-300">
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom 3-Color Gradient Combination */}
        <div className="rounded-xl border border-[#232530] bg-[#0B0C10] p-4 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
            Custom Color Gradient Combination
          </div>
          <div
            className="h-8 w-full rounded-lg border border-white/10"
            style={{ background: `linear-gradient(90deg, ${custom1}, ${custom2}, ${custom3})` }}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              {[
                { label: "Color 1", val: custom1, set: setCustom1 },
                { label: "Color 2", val: custom2, set: setCustom2 },
                { label: "Color 3", val: custom3, set: setCustom3 },
              ].map((c) => (
                <label key={c.label} className="inline-flex items-center gap-2 text-xs text-slate-400">
                  {c.label}
                  <input
                    type="color"
                    value={c.val}
                    onChange={(e) => c.set(e.target.value)}
                    className="h-7 w-7 cursor-pointer rounded border border-[#2A2D3A] bg-transparent p-0"
                  />
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setGradFrom(custom1);
                setGradMid(custom2);
                setGradTo(custom3);
                setHeroTextColor("#FFFFFF");
                toast("success", "Custom gradient applied! Click Save Products Page.");
              }}
              className="rounded-lg bg-orange-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-orange-400 cursor-pointer"
            >
              Use Custom
            </button>
          </div>
        </div>

        <ImageUploadInput
          label="Banner Background Image (Upload or URL)"
          value={heroBgImage}
          folder="banners"
          onChange={(url) => setHeroBgImage(url)}
        />
      </AdminCard>

      {/* Page Section Background Color */}
      <SectionBgPicker
        label="Page Section Background Color"
        value={pageBgColor}
        onChange={setPageBgColor}
      />

      {/* SEO Meta Tags */}
      <AdminCard title="SEO Meta Tags">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={darkLabelCls}>Meta Title</label>
            <input
              type="text"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              placeholder="Software Products — Trackolab CRM & HRMS"
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>Meta Keywords</label>
            <input
              type="text"
              value={metaKeywords}
              onChange={(e) => setMetaKeywords(e.target.value)}
              placeholder="crm software, hrms software, trackolab"
              className={darkInputCls}
            />
          </div>
        </div>
        <div>
          <label className={darkLabelCls}>Meta Description</label>
          <textarea
            rows={2}
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            className={darkInputCls}
          />
        </div>
      </AdminCard>

      {/* Dynamic Product Cards */}
      {products.map((prod, idx) => {
        const feats: { title: string; description: string }[] = Array.isArray(prod.features) && prod.features.length > 0
          ? prod.features
          : [
              { title: "", description: "" },
              { title: "", description: "" },
              { title: "", description: "" },
              { title: "", description: "" },
            ];

        return (
          <AdminCard
            key={prod._id}
            title={`Product #${idx + 1}: ${prod.name}`}
            action={
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-[#2A2D3A] bg-[#0B0C10] px-2.5 py-1 font-mono text-[10px] text-slate-400">
                  {prod.slug}
                </span>
                <select
                  value={prod.status || "published"}
                  onChange={(e) => updateProduct(idx, { status: e.target.value })}
                  className="rounded-full border border-[#2A2D3A] bg-[#0B0C10] px-2.5 py-1 text-[10px] font-bold text-emerald-400 uppercase outline-none cursor-pointer"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleRemoveProduct(prod._id, prod.name)}
                  className="rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-[11px] font-bold text-rose-400 hover:bg-rose-500 hover:text-white cursor-pointer transition"
                >
                  Remove
                </button>
              </div>
            }
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Fields */}
              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={darkLabelCls}>Badge Label</label>
                    <input
                      type="text"
                      value={prod.category || ""}
                      onChange={(e) => updateProduct(idx, { category: e.target.value })}
                      placeholder="Sales & Lead Management"
                      className={darkInputCls}
                    />
                  </div>
                  <div>
                    <label className={darkLabelCls}>Product Title</label>
                    <input
                      type="text"
                      value={prod.name || ""}
                      onChange={(e) => updateProduct(idx, { name: e.target.value })}
                      className={darkInputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={darkLabelCls}>Description</label>
                  <textarea
                    rows={3}
                    value={prod.description || prod.shortDescription || ""}
                    onChange={(e) =>
                      updateProduct(idx, {
                        description: e.target.value,
                        shortDescription: e.target.value,
                      })
                    }
                    className={darkInputCls}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={darkLabelCls}>CTA Button Text</label>
                    <input
                      type="text"
                      value={prod.ctaLabel || ""}
                      onChange={(e) => updateProduct(idx, { ctaLabel: e.target.value })}
                      placeholder="Request CRM Demo"
                      className={darkInputCls}
                    />
                  </div>
                  <div>
                    <label className={darkLabelCls}>CTA Button URL (Optional)</label>
                    <input
                      type="text"
                      value={prod.ctaHref || ""}
                      onChange={(e) => updateProduct(idx, { ctaHref: e.target.value })}
                      placeholder="/contact?type=demo"
                      className={darkInputCls}
                    />
                  </div>
                </div>

                {/* Feature Modules */}
                <div className="space-y-2.5 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Feature Modules ({feats.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateProduct(idx, {
                          features: [...feats, { title: "", description: "" }],
                        })
                      }
                      className="text-[11px] font-bold text-orange-400 hover:underline cursor-pointer"
                    >
                      + Add Module
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {feats.map((f, fi) => (
                      <div
                        key={fi}
                        className="rounded-xl border border-[#232530] bg-[#0B0C10] p-3 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={f.title || ""}
                            placeholder={`Module ${fi + 1} title`}
                            onChange={(e) => updateFeature(idx, fi, { title: e.target.value })}
                            className={darkInputCls}
                          />
                          {feats.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateProduct(idx, {
                                  features: feats.filter((_, i) => i !== fi),
                                })
                              }
                              className="text-rose-400 hover:text-rose-300 cursor-pointer shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <textarea
                          rows={2}
                          value={f.description || ""}
                          placeholder="Module description"
                          onChange={(e) => updateFeature(idx, fi, { description: e.target.value })}
                          className={darkInputCls}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Image Preview + Upload */}
              <div className="lg:col-span-5 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Product Image (1100×800 px)
                </div>
                <div className="overflow-hidden rounded-2xl border border-[#232530] bg-[#0B0C10] aspect-[16/11] flex items-center justify-center">
                  {prod.heroImage ? (
                    <img
                      src={prod.heroImage}
                      alt={prod.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-slate-500">No image uploaded yet</span>
                  )}
                </div>
                <ImageUploadInput
                  label="Upload or paste image URL"
                  value={prod.heroImage || ""}
                  folder="products"
                  onChange={(url) => updateProduct(idx, { heroImage: url })}
                />
              </div>
            </div>
          </AdminCard>
        );
      })}

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1F212B] bg-[#0E0F14] px-5 py-4">
        <button
          type="button"
          onClick={handleAddProduct}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2D3A] bg-[#0B0C10] px-5 py-2 text-xs font-bold text-white hover:border-orange-500/60 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Add New Product
        </button>
        <button
          type="button"
          onClick={handleSaveAll}
          disabled={saving}
          className="rounded-full bg-orange-500 px-6 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-orange-500/20 hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
        >
          {saving ? "Saving..." : "Save Products Page"}
        </button>
      </div>

      {/* Why Choose Trackolab (4 Benefits) */}
      <AdminCard title="Why Choose Trackolab (4 Benefits)">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b, i) => (
            <div key={i} className="rounded-xl border border-[#232530] bg-[#0B0C10] p-4 space-y-2.5">
              <span className="font-mono text-[10px] font-bold text-orange-400">
                0{i + 1}
              </span>
              <input
                type="text"
                value={b.title}
                onChange={(e) => {
                  const next = [...benefits];
                  next[i] = { ...next[i], title: e.target.value };
                  setBenefits(next);
                }}
                className={darkInputCls}
              />
              <textarea
                rows={3}
                value={b.description}
                onChange={(e) => {
                  const next = [...benefits];
                  next[i] = { ...next[i], description: e.target.value };
                  setBenefits(next);
                }}
                className={darkInputCls}
              />
            </div>
          ))}
        </div>
      </AdminCard>

      {/* Frequently Asked Questions (FAQs) */}
      <AdminCard
        title="Frequently Asked Questions (FAQs)"
        subtitle="Edit, add, or remove FAQs on the Products page."
        action={
          <button
            type="button"
            onClick={() => setFaqs((prev) => [...prev, { title: "", description: "" }])}
            className="inline-flex items-center gap-1 rounded-full border border-[#2A2D3A] bg-[#0B0C10] px-4 py-1.5 text-xs font-bold text-white hover:border-orange-500/60 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add FAQ
          </button>
        }
      >
        {faqs.length === 0 ? (
          <p className="text-xs text-slate-500">
            No FAQs added yet. Click &ldquo;+ Add FAQ&rdquo; to create one.
          </p>
        ) : (
          <div className="space-y-3">
            {faqs.map((faq, fi) => (
              <div
                key={fi}
                className="rounded-xl border border-[#232530] bg-[#0B0C10] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-orange-400">
                    FAQ 0{fi + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== fi))}
                    className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={faq.title}
                  placeholder="Question"
                  onChange={(e) => {
                    const next = [...faqs];
                    next[fi] = { ...next[fi], title: e.target.value };
                    setFaqs(next);
                  }}
                  className={darkInputCls}
                />
                <textarea
                  rows={2}
                  value={faq.description}
                  placeholder="Answer"
                  onChange={(e) => {
                    const next = [...faqs];
                    next[fi] = { ...next[fi], description: e.target.value };
                    setFaqs(next);
                  }}
                  className={darkInputCls}
                />
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
