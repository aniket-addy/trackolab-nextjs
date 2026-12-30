"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, ExternalLink, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { api } from "@/client/api";
import { ToastContainer, ToastMessage } from "@/components/ui/Toast";
import {
  AdminCard,
  ImageUploadInput,
  darkInputCls,
  darkLabelCls,
} from "@/components/admin/AdminUI";

const SERVICE_THEMES = [
  { value: "default", label: "Default Light" },
  { value: "warm", label: "Warm Orange" },
  { value: "ocean", label: "Ocean Blue" },
  { value: "berry", label: "Berry Fuchsia" },
  { value: "amber", label: "Warm Amber" },
  { value: "teal", label: "Deep Teal" },
  { value: "midnight", label: "Midnight Slate" },
];

const DEFAULT_CUSTOMERS = [
  { name: "PropPulse", sector: "Real Estate" },
  { name: "EduScale", sector: "Education" },
  { name: "CareFirst", sector: "Healthcare" },
  { name: "UrbanKart", sector: "E-commerce" },
  { name: "FinEdge", sector: "FinTech" },
  { name: "CloudNest", sector: "SaaS" },
  { name: "GlobalLink", sector: "Logistics" },
  { name: "BuildRight", sector: "Infrastructure" },
  { name: "MedCore", sector: "Diagnostics" },
  { name: "VoltLabs", sector: "Startups" },
];

const SECTION_LABELS: Record<string, { name: string; desc: string; manageHref?: string; manageLabel?: string }> = {
  hero: { name: "Hero Banner", desc: "Main headline, CTAs & 3-card glowing deck", manageHref: "/admin/banners", manageLabel: "Open Hero Editor" },
  intro: { name: "About Trackolab", desc: "Team image, company overview & 4 cards" },
  trusted: { name: "Trusted Customers", desc: "Infinite scrolling customer marquee strip" },
  products: { name: "Products (CRM/HRMS)", desc: "Two alternating CRM & HRMS showcases", manageHref: "/admin/products", manageLabel: "Manage All Products" },
  services: { name: "Services", desc: "Heading & 6 service cards on Home page", manageHref: "/admin/services", manageLabel: "Manage Services" },
  why_choose: { name: "Why Choose", desc: "Heading, description & 4 trust cards" },
  cta: { name: "CTA Banner", desc: "Dark navy conversion banner & 2 buttons" },
  pricing: { name: "Pricing", desc: "Simple, transparent pricing section & plans" },
  testimonials: { name: "Testimonials", desc: "Heading & customer quotes", manageHref: "/admin/testimonials", manageLabel: "Manage Testimonials" },
  faq: { name: "Quote Form", desc: "Dark inquiry form, office & email" },
  industries: { name: "Industries", desc: "Industry verticals grid", manageHref: "/admin/industries", manageLabel: "Manage Industries" },
  portfolio: { name: "Portfolio", desc: "Featured projects", manageHref: "/admin/portfolio", manageLabel: "Manage Portfolio" },
  case_studies: { name: "Case Studies", desc: "Result-driven case studies" },
  process: { name: "Development Process", desc: "Step-by-step workflow" },
  tech_stack: { name: "Tech Stack", desc: "Technology badges" },
  stats: { name: "Trust Stats Strip", desc: "Key metric counters" },
  blog: { name: "Latest Blog Articles", desc: "Recent articles strip", manageHref: "/admin/blog", manageLabel: "Manage Blog" },
};

function PageBuilderInner() {
  const searchParams = useSearchParams();
  const focusSection = searchParams.get("section") || "";

  const [pages, setPages] = useState<any[]>([]);
  const [pageId, setPageId] = useState("");
  const [sections, setSections] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [savingProducts, setSavingProducts] = useState(false);
  const [savingServices, setSavingServices] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((type: ToastMessage["type"], text: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  }, []);

  useEffect(() => {
    api
      .get<{ items: any[] }>("/api/admin/resource/pages")
      .then((res) => {
        setPages(res.items || []);
        const home = res.items?.find((p) => p.isHomepage || p.slug === "home") || res.items?.[0];
        if (home) setPageId(home._id);
      })
      .catch(() => toast("error", "Failed to load pages"));

    api.get<{ items: any[] }>("/api/admin/resource/products").then((r) => setProducts(r.items || [])).catch(() => {});
    api.get<{ items: any[] }>("/api/admin/resource/services").then((r) => setServices(r.items || [])).catch(() => {});
    api.get<{ items: any[] }>("/api/admin/resource/testimonials").then((r) => setTestimonials(r.items || [])).catch(() => {});
  }, [toast]);

  useEffect(() => {
    if (!pageId) return;
    api
      .get<{ sections: any[] }>(`/api/admin/pages/${pageId}/sections`)
      .then((res) => setSections(res.sections || []))
      .catch(() => toast("error", "Failed to load sections"));
  }, [pageId, toast]);

  async function handleSaveSections(nextSections?: any[]) {
    if (!pageId) return;
    setSaving(true);
    try {
      const payload = nextSections || sections;
      const res = await api.put<{ sections: any[] }>(`/api/admin/pages/${pageId}/sections`, {
        sections: payload,
      });
      setSections(res.sections || []);
      toast("success", "Changes saved & live on homepage!");
    } catch (err: any) {
      toast("error", err?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function saveProducts(fields: "details" | "pricing" = "details") {
    setSavingProducts(true);
    try {
      for (const p of products) {
        if (fields === "pricing") {
          await api.put(`/api/admin/resource/products/${p._id}`, {
            pricingPlans: p.pricingPlans || [],
          });
        } else {
          await api.put(`/api/admin/resource/products/${p._id}`, {
            name: p.name,
            tagline: p.tagline,
            shortDescription: p.shortDescription,
            description: p.description,
            heroImage: p.heroImage,
            ctaLabel: p.ctaLabel,
            ctaHref: p.ctaHref,
            status: p.status || "published",
          });
        }
      }
      toast("success", fields === "pricing" ? "Pricing plans saved!" : "Products saved!");
    } catch (err: any) {
      toast("error", err?.message || "Failed to save products");
    } finally {
      setSavingProducts(false);
    }
  }

  async function handleAddProduct() {
    setSavingProducts(true);
    try {
      const nextNum = products.length + 1;
      const slug = `trackolab-product-${Date.now().toString(36)}`;
      const res = await api.post<{ item: any }>("/api/admin/resource/products", {
        name: `New Product ${nextNum}`,
        slug,
        tagline: "Short compelling tagline",
        shortDescription: "Describe what this product helps businesses achieve.",
        description: "Describe what this product helps businesses achieve.",
        heroImage: "",
        ctaLabel: "Book Free Demo",
        ctaHref: `/contact?type=demo&product=${slug}`,
        status: "published",
        order: nextNum,
      });
      setProducts((prev) => [...prev, res.item]);
      toast("success", "New product added! Edit details and click Save Products.");
    } catch (err: any) {
      toast("error", err?.message || "Failed to add product");
    } finally {
      setSavingProducts(false);
    }
  }

  async function handleDeleteProduct(id: string, name: string) {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await api.del(`/api/admin/resource/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast("success", "Product deleted.");
    } catch (err: any) {
      toast("error", err?.message || "Failed to delete product");
    }
  }

  function updateService(idx: number, patch: Record<string, any>) {
    setServices((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], ...patch };
      return copy;
    });
  }

  async function saveServices() {
    setSavingServices(true);
    try {
      if (servicesSec) {
        await api.put(`/api/admin/pages/${pageId}/sections`, { sections });
      }
      for (const s of services) {
        await api.put(`/api/admin/resource/services/${s._id}`, {
          name: s.name,
          category: s.category,
          theme: s.theme || "default",
          shortDescription: s.shortDescription,
          image: s.image || "",
          ctaLabel: s.ctaLabel || "Contact Us",
          ctaHref: s.ctaHref || `/services/${s.slug}`,
          status: s.status || "published",
        });
      }
      toast("success", "Services & heading saved!");
    } catch (err: any) {
      toast("error", err?.message || "Failed to save services");
    } finally {
      setSavingServices(false);
    }
  }

  async function handleAddService() {
    setSavingServices(true);
    try {
      const nextNum = services.length + 1;
      const slug = `trackolab-service-${Date.now().toString(36)}`;
      const res = await api.post<{ item: any }>("/api/admin/resource/services", {
        name: `New Service ${nextNum}`,
        slug,
        category: "Growth",
        theme: "default",
        shortDescription: "Describe what this service delivers for clients.",
        image: "",
        ctaLabel: "Contact Us",
        ctaHref: "/contact?type=quote",
        status: "published",
        order: nextNum,
      });
      setServices((prev) => [...prev, res.item]);
      toast("success", "New service added! Edit details and click Save Services.");
    } catch (err: any) {
      toast("error", err?.message || "Failed to add service");
    } finally {
      setSavingServices(false);
    }
  }

  async function handleDeleteService(id: string, name: string) {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await api.del(`/api/admin/resource/services/${id}`);
      setServices((prev) => prev.filter((s) => s._id !== id));
      toast("success", "Service deleted.");
    } catch (err: any) {
      toast("error", err?.message || "Failed to delete service");
    }
  }

  function updateSection(idx: number, patch: Record<string, any>) {
    setSections((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], ...patch };
      return copy;
    });
  }

  function updateSectionMeta(idx: number, patch: Record<string, any>) {
    setSections((prev) => {
      const copy = [...prev];
      copy[idx] = {
        ...copy[idx],
        metadata: { ...(copy[idx].metadata || {}), ...patch },
      };
      return copy;
    });
  }

  function moveSection(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    setSections((prev) => {
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  }

  function updateCard(secIdx: number, cardIdx: number, patch: Record<string, any>) {
    setSections((prev) => {
      const copy = [...prev];
      const cards = [...(copy[secIdx].cards || [])];
      cards[cardIdx] = { ...cards[cardIdx], ...patch };
      copy[secIdx] = { ...copy[secIdx], cards };
      return copy;
    });
  }

  function updateProduct(idx: number, patch: Record<string, any>) {
    setProducts((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], ...patch };
      return copy;
    });
  }

  function updatePlan(prodIdx: number, planIdx: number, patch: Record<string, any>) {
    setProducts((prev) => {
      const copy = [...prev];
      const plans = [...(copy[prodIdx].pricingPlans || [])];
      plans[planIdx] = { ...plans[planIdx], ...patch };
      copy[prodIdx] = { ...copy[prodIdx], pricingPlans: plans };
      return copy;
    });
  }

  const introIdx = sections.findIndex((s) => s.type === "intro");
  const introSec = introIdx >= 0 ? sections[introIdx] : null;
  const ctaIdx = sections.findIndex((s) => s.type === "cta");
  const ctaSec = ctaIdx >= 0 ? sections[ctaIdx] : null;
  const servicesIdx = sections.findIndex((s) => s.type === "services");
  const servicesSec = servicesIdx >= 0 ? sections[servicesIdx] : null;
  const whyIdx = sections.findIndex((s) => s.type === "why_choose");
  const whySec = whyIdx >= 0 ? sections[whyIdx] : null;
  const testIdx = sections.findIndex((s) => s.type === "testimonials");
  const testSec = testIdx >= 0 ? sections[testIdx] : null;
  const faqIdx = sections.findIndex((s) => s.type === "faq");
  const faqSec = faqIdx >= 0 ? sections[faqIdx] : null;

  const trustedList: { name: string; sector: string; logo?: string }[] =
    Array.isArray(introSec?.metadata?.trustedCustomers) && introSec.metadata.trustedCustomers.length > 0
      ? introSec.metadata.trustedCustomers
      : DEFAULT_CUSTOMERS;

  const SaveBtn = (
    <button
      type="button"
      onClick={() => handleSaveSections()}
      disabled={saving}
      className="rounded-full bg-orange-500 px-6 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
    >
      {saving ? "Saving..." : "Save Changes"}
    </button>
  );

  return (
    <div className="space-y-6">
      {/* 1. ABOUT TRACKOLAB (intro) */}
      {focusSection === "intro" && introSec && (
        <AdminCard
          title="About Trackolab"
          subtitle="Matches the live About section: team image, heading, description & 4 cards (2×2 grid)."
          action={SaveBtn}
        >
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <label className={darkLabelCls}>Section Heading</label>
                <input
                  type="text"
                  value={introSec.title || ""}
                  onChange={(e) => updateSection(introIdx, { title: e.target.value })}
                  className={darkInputCls}
                />
              </div>
              <div>
                <label className={darkLabelCls}>Description</label>
                <textarea
                  rows={4}
                  value={introSec.description || ""}
                  onChange={(e) => updateSection(introIdx, { description: e.target.value })}
                  className={darkInputCls}
                />
              </div>
            </div>
            <div className="lg:col-span-5 space-y-3">
              <div className="overflow-hidden rounded-2xl border border-[#232530] bg-[#0B0C10] h-40">
                <img
                  src={introSec.image || "/images/about-trackolab.jpg"}
                  alt="About Trackolab"
                  className="h-full w-full object-cover"
                />
              </div>
              <ImageUploadInput
                label="About Team Image"
                value={introSec.image}
                folder="sections"
                onChange={(url) => updateSection(introIdx, { image: url })}
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-[#1F212B] pt-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Capability Cards ({(introSec.cards || []).length})
              </span>
              {(introSec.cards || []).length < 4 && (
                <button
                  type="button"
                  onClick={() =>
                    updateSection(introIdx, {
                      cards: [...(introSec.cards || []), { title: "Business Automation", description: "" }],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-orange-500/40 bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-400 hover:bg-orange-500 hover:text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Card
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(introSec.cards || []).slice(0, 4).map((card: any, ci: number) => (
                <div key={ci} className="rounded-xl border border-[#232530] bg-[#0B0C10] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-orange-400">
                      CARD 0{ci + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(introIdx, {
                          cards: (introSec.cards || []).filter((_: any, idx: number) => idx !== ci),
                        })
                      }
                      className="text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={card.title || ""}
                    onChange={(e) => updateCard(introIdx, ci, { title: e.target.value })}
                    placeholder="Card Title"
                    className={darkInputCls}
                  />
                  <textarea
                    rows={2}
                    value={card.description || ""}
                    onChange={(e) => updateCard(introIdx, ci, { description: e.target.value })}
                    placeholder="Card Description"
                    className={darkInputCls}
                  />
                </div>
              ))}
            </div>
          </div>
        </AdminCard>
      )}

      {/* 2. TRUSTED CUSTOMERS (marquee right after About) */}
      {focusSection === "trusted" && introSec && (
        <AdminCard
          title="Trusted Customers"
          subtitle="Scrolling customer marquee shown right below About Trackolab."
          action={SaveBtn}
        >
          <div>
            <label className={darkLabelCls}>Marquee Heading</label>
            <input
              type="text"
              value={introSec.metadata?.trustedTitle ?? "Our Trusted Customers"}
              onChange={(e) => updateSectionMeta(introIdx, { trustedTitle: e.target.value })}
              className={darkInputCls}
            />
          </div>

          <div className="space-y-3 border-t border-[#1F212B] pt-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Customer Badges ({trustedList.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateSectionMeta(introIdx, {
                    trustedCustomers: [...trustedList, { name: "New Client", sector: "Technology", logo: "" }],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-orange-500/40 bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-400 hover:bg-orange-500 hover:text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Customer
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {trustedList.map((c, idx) => (
                <div key={idx} className="rounded-xl border border-[#232530] bg-[#0B0C10] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {c.logo && (
                        <img
                          src={c.logo}
                          alt={c.name}
                          className="h-6 w-6 rounded border border-[#2A2D3A] bg-white object-contain p-0.5"
                        />
                      )}
                      <span className="font-mono text-[10px] font-bold text-orange-400">
                        #{idx + 1}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateSectionMeta(introIdx, {
                          trustedCustomers: trustedList.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={c.name}
                    placeholder="Company Name"
                    onChange={(e) => {
                      const next = [...trustedList];
                      next[idx] = { ...next[idx], name: e.target.value };
                      updateSectionMeta(introIdx, { trustedCustomers: next });
                    }}
                    className={darkInputCls}
                  />
                  <input
                    type="text"
                    value={c.sector}
                    placeholder="Sector (e.g. Real Estate)"
                    onChange={(e) => {
                      const next = [...trustedList];
                      next[idx] = { ...next[idx], sector: e.target.value };
                      updateSectionMeta(introIdx, { trustedCustomers: next });
                    }}
                    className={darkInputCls}
                  />
                  <ImageUploadInput
                    label="Logo / Image (Optional)"
                    value={c.logo || ""}
                    folder="customers"
                    onChange={(url) => {
                      const next = [...trustedList];
                      next[idx] = { ...next[idx], logo: url };
                      updateSectionMeta(introIdx, { trustedCustomers: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </AdminCard>
      )}

      {/* 3. PRODUCTS (CRM, HRMS & MORE) */}
      {focusSection === "products" && (
        <AdminCard
          title="Products (CRM, HRMS & More)"
          subtitle="Manage the alternating product showcase sections on the homepage or add a new product."
          action={
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleAddProduct}
                disabled={savingProducts}
                className="inline-flex items-center gap-1.5 rounded-xl border border-orange-500/50 bg-orange-500/10 px-4 py-2 text-xs font-bold text-orange-400 hover:bg-orange-500 hover:text-white disabled:opacity-60 cursor-pointer transition"
              >
                <Plus className="h-3.5 w-3.5" /> Add Product
              </button>
              <Link
                href="/admin/products"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-4 py-2 text-xs font-bold text-slate-300 hover:border-orange-500/60 hover:text-orange-400"
              >
                All Products <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => saveProducts("details")}
                disabled={savingProducts}
                className="rounded-full bg-orange-500 px-6 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
              >
                {savingProducts ? "Saving..." : "Save Products"}
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {products.map((prod, idx) => (
              <div
                key={prod._id}
                className="rounded-2xl border border-[#232530] bg-[#0B0C10] p-5 space-y-3.5"
              >
                <div className="flex items-center justify-between border-b border-[#1F212B] pb-2.5">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-orange-400">
                    Product {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={prod.status || "published"}
                      onChange={(e) => updateProduct(idx, { status: e.target.value })}
                      className="rounded-full border border-[#2A2D3A] bg-[#13141B] px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 uppercase outline-none cursor-pointer"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(prod._id, prod.name)}
                      className="text-rose-400 hover:text-rose-300 cursor-pointer"
                      title="Delete product"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {prod.heroImage && (
                  <div className="overflow-hidden rounded-xl border border-[#1F212B] bg-[#13141B] h-36">
                    <img src={prod.heroImage} alt={prod.name} className="h-full w-full object-cover" />
                  </div>
                )}
                <div>
                  <label className={darkLabelCls}>Product Title</label>
                  <input
                    type="text"
                    value={prod.name || ""}
                    onChange={(e) => updateProduct(idx, { name: e.target.value })}
                    className={darkInputCls}
                  />
                </div>
                <div>
                  <label className={darkLabelCls}>Tagline</label>
                  <input
                    type="text"
                    value={prod.tagline || ""}
                    onChange={(e) => updateProduct(idx, { tagline: e.target.value })}
                    className={darkInputCls}
                  />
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
                <ImageUploadInput
                  label="Product Dashboard Image"
                  value={prod.heroImage}
                  folder="products"
                  onChange={(url) => updateProduct(idx, { heroImage: url })}
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={darkLabelCls}>Button Text</label>
                    <input
                      type="text"
                      value={prod.ctaLabel || ""}
                      onChange={(e) => updateProduct(idx, { ctaLabel: e.target.value })}
                      className={darkInputCls}
                    />
                  </div>
                  <div>
                    <label className={darkLabelCls}>Button Link</label>
                    <input
                      type="text"
                      value={prod.ctaHref || ""}
                      onChange={(e) => updateProduct(idx, { ctaHref: e.target.value })}
                      className={darkInputCls}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      )}

      {/* 4. SERVICES MANAGER — Screenshot Style 2-Col Card Editor */}
      {focusSection === "services" && servicesSec && (
        <AdminCard
          title="Services Manager"
          subtitle="Edit heading prefix/highlight and each service card's tag, color theme, image, and button."
          action={
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleAddService}
                disabled={savingServices}
                className="inline-flex items-center gap-1.5 rounded-xl border border-orange-500/50 bg-orange-500/10 px-4 py-2 text-xs font-bold text-orange-400 hover:bg-orange-500 hover:text-white disabled:opacity-60 cursor-pointer transition"
              >
                <Plus className="h-3.5 w-3.5" /> Add Service
              </button>
              <Link
                href="/admin/services"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-4 py-2 text-xs font-bold text-slate-300 hover:border-orange-500/60 hover:text-orange-400"
              >
                All Services <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={saveServices}
                disabled={savingServices}
                className="rounded-full bg-orange-500 px-6 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
              >
                {savingServices ? "Saving..." : "Save Services"}
              </button>
            </div>
          }
        >
          {/* Section Heading Prefix & Highlight */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={darkLabelCls}>Section Heading Prefix</label>
              <input
                type="text"
                value={servicesSec.metadata?.headingPrefix ?? "Everything You Need to"}
                onChange={(e) => updateSectionMeta(servicesIdx, { headingPrefix: e.target.value })}
                placeholder="Everything You Need to"
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Section Heading Highlight</label>
              <input
                type="text"
                value={servicesSec.metadata?.headingHighlight ?? "Launch & Scale"}
                onChange={(e) => updateSectionMeta(servicesIdx, { headingHighlight: e.target.value })}
                placeholder="Launch & Scale"
                className={darkInputCls}
              />
            </div>
          </div>

          {/* 2-Column Service Cards Editor */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 border-t border-[#1F212B] pt-5">
            {services.map((svc, idx) => (
              <div
                key={svc._id}
                className="rounded-2xl border border-[#232530] bg-[#0B0C10] p-5 space-y-3.5"
              >
                <div className="flex items-center justify-between border-b border-[#1F212B] pb-2.5">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-orange-400">
                    Service {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={svc.status || "published"}
                      onChange={(e) => updateService(idx, { status: e.target.value })}
                      className="rounded-full border border-[#2A2D3A] bg-[#13141B] px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 uppercase outline-none cursor-pointer"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteService(svc._id, svc.name)}
                      className="text-rose-400 hover:text-rose-300 cursor-pointer"
                      title="Delete service"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={darkLabelCls}>Tag Label</label>
                    <input
                      type="text"
                      value={svc.category || ""}
                      onChange={(e) => updateService(idx, { category: e.target.value })}
                      placeholder="UI/UX & Brand"
                      className={darkInputCls}
                    />
                  </div>
                  <div>
                    <label className={darkLabelCls}>Color Theme</label>
                    <select
                      value={svc.theme || "default"}
                      onChange={(e) => updateService(idx, { theme: e.target.value })}
                      className={darkInputCls}
                    >
                      {SERVICE_THEMES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={darkLabelCls}>Card Title</label>
                  <input
                    type="text"
                    value={svc.name || ""}
                    onChange={(e) => updateService(idx, { name: e.target.value })}
                    className={darkInputCls}
                  />
                </div>

                <div>
                  <label className={darkLabelCls}>Description</label>
                  <textarea
                    rows={3}
                    value={svc.shortDescription || ""}
                    onChange={(e) => updateService(idx, { shortDescription: e.target.value })}
                    className={darkInputCls}
                  />
                </div>

                <ImageUploadInput
                  label="Card Background Image (Optional)"
                  value={svc.image || ""}
                  folder="services"
                  onChange={(url) => updateService(idx, { image: url })}
                />

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={darkLabelCls}>Button Text</label>
                    <input
                      type="text"
                      value={svc.ctaLabel || ""}
                      onChange={(e) => updateService(idx, { ctaLabel: e.target.value })}
                      placeholder="Contact Us"
                      className={darkInputCls}
                    />
                  </div>
                  <div>
                    <label className={darkLabelCls}>Button Link</label>
                    <input
                      type="text"
                      value={svc.ctaHref || ""}
                      onChange={(e) => updateService(idx, { ctaHref: e.target.value })}
                      placeholder="/contact?type=quote"
                      className={darkInputCls}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      )}

      {/* 5. WHY CHOOSE — Heading, Description & 4 Cards */}
      {focusSection === "why_choose" && whySec && (
        <AdminCard
          title="Why Choose Trackolab"
          subtitle="Heading, description & 4 value cards shown on the homepage."
          action={SaveBtn}
        >
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className={darkLabelCls}>Section Heading</label>
              <input
                type="text"
                value={whySec.title || ""}
                onChange={(e) => updateSection(whyIdx, { title: e.target.value })}
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Description</label>
              <textarea
                rows={2}
                value={whySec.description || ""}
                onChange={(e) => updateSection(whyIdx, { description: e.target.value })}
                className={darkInputCls}
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-[#1F212B] pt-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Trust Cards ({(whySec.cards || []).length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateSection(whyIdx, {
                    cards: [...(whySec.cards || []), { title: "New Card", description: "" }],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-orange-500/40 bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-400 hover:bg-orange-500 hover:text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Card
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(whySec.cards || []).map((card: any, ci: number) => (
                <div key={ci} className="rounded-xl border border-[#232530] bg-[#0B0C10] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-orange-400">
                      CARD 0{ci + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(whyIdx, {
                          cards: (whySec.cards || []).filter((_: any, idx: number) => idx !== ci),
                        })
                      }
                      className="text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={card.title || ""}
                    onChange={(e) => updateCard(whyIdx, ci, { title: e.target.value })}
                    placeholder="Card Title"
                    className={darkInputCls}
                  />
                  <textarea
                    rows={2}
                    value={card.description || ""}
                    onChange={(e) => updateCard(whyIdx, ci, { description: e.target.value })}
                    placeholder="Card Description"
                    className={darkInputCls}
                  />
                </div>
              ))}
            </div>
          </div>
        </AdminCard>
      )}

      {/* 6. CTA BANNER — Heading, Description & 2 Buttons */}
      {focusSection === "cta" && ctaSec && (
        <AdminCard
          title="CTA Banner"
          subtitle="Dark navy conversion banner right below Why Choose."
          action={SaveBtn}
        >
          <div>
            <label className={darkLabelCls}>Heading</label>
            <input
              type="text"
              value={ctaSec.title || ""}
              onChange={(e) => updateSection(ctaIdx, { title: e.target.value })}
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>Description</label>
            <textarea
              rows={2}
              value={ctaSec.description || ""}
              onChange={(e) => updateSection(ctaIdx, { description: e.target.value })}
              className={darkInputCls}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-[#1F212B] pt-4">
            {[0, 1].map((bi) => {
              const def =
                bi === 0
                  ? { label: "Book Your Free Demo", href: "/contact?type=demo" }
                  : { label: "Get a Quote", href: "/contact?type=quote" };
              const btn = ctaSec.buttons?.[bi] || def;
              return (
                <div key={bi} className="rounded-xl border border-[#232530] bg-[#0B0C10] p-4 space-y-2.5">
                  <span className="font-mono text-[10px] font-bold text-orange-400">
                    {bi === 0 ? "PRIMARY BUTTON" : "SECONDARY BUTTON"}
                  </span>
                  <div>
                    <label className={darkLabelCls}>Button Text</label>
                    <input
                      type="text"
                      value={btn.label || ""}
                      onChange={(e) => {
                        const next = [...(ctaSec.buttons || [
                          { label: "Book Your Free Demo", href: "/contact?type=demo", variant: "primary", enabled: true },
                          { label: "Get a Quote", href: "/contact?type=quote", variant: "secondary", enabled: true },
                        ])];
                        next[bi] = { ...btn, label: e.target.value };
                        updateSection(ctaIdx, { buttons: next });
                      }}
                      className={darkInputCls}
                    />
                  </div>
                  <div>
                    <label className={darkLabelCls}>Button Link</label>
                    <input
                      type="text"
                      value={btn.href || ""}
                      onChange={(e) => {
                        const next = [...(ctaSec.buttons || [
                          { label: "Book Your Free Demo", href: "/contact?type=demo", variant: "primary", enabled: true },
                          { label: "Get a Quote", href: "/contact?type=quote", variant: "secondary", enabled: true },
                        ])];
                        next[bi] = { ...btn, href: e.target.value };
                        updateSection(ctaIdx, { buttons: next });
                      }}
                      className={darkInputCls}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </AdminCard>
      )}

      {/* 7. PRICING — Heading/Subtitle + CRM/HRMS Pricing Plans */}
      {focusSection === "pricing" && ctaSec && (
        <div className="space-y-6">
          <AdminCard
            title="Pricing Section Header"
            subtitle="Heading & subtitle shown above the CRM/HRMS Monthly/Yearly pricing switchers."
            action={SaveBtn}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={darkLabelCls}>Pricing Heading</label>
                <input
                  type="text"
                  value={ctaSec.metadata?.pricingTitle ?? "Simple, Transparent Pricing"}
                  onChange={(e) => updateSectionMeta(ctaIdx, { pricingTitle: e.target.value })}
                  className={darkInputCls}
                />
              </div>
              <div>
                <label className={darkLabelCls}>Pricing Subtitle</label>
                <input
                  type="text"
                  value={
                    ctaSec.metadata?.pricingSubtitle ??
                    "Choose your product and switch between monthly or yearly billing."
                  }
                  onChange={(e) => updateSectionMeta(ctaIdx, { pricingSubtitle: e.target.value })}
                  className={darkInputCls}
                />
              </div>
            </div>
          </AdminCard>

          <AdminCard
            title="CRM & HRMS Pricing Plans"
            subtitle="Edit plan names, monthly prices, descriptions & popular badge."
            action={
              <button
                type="button"
                onClick={() => saveProducts("pricing")}
                disabled={savingProducts}
                className="rounded-full bg-orange-500 px-6 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
              >
                {savingProducts ? "Saving..." : "Save Pricing Plans"}
              </button>
            }
          >
            <div className="space-y-6">
              {products.slice(0, 2).map((prod, pi) => (
                <div key={prod._id} className="space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-orange-400">
                    {prod.name} Plans
                  </div>
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    {(prod.pricingPlans || []).map((plan: any, idx: number) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#232530] bg-[#0B0C10] p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold text-slate-400">
                            PLAN 0{idx + 1}
                          </span>
                          <label className="flex items-center gap-1.5 text-[10px] font-bold text-orange-400 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!!plan.highlighted}
                              onChange={(e) => updatePlan(pi, idx, { highlighted: e.target.checked })}
                            />
                            Popular
                          </label>
                        </div>
                        <input
                          type="text"
                          value={plan.name || ""}
                          onChange={(e) => updatePlan(pi, idx, { name: e.target.value })}
                          placeholder="Plan Name"
                          className={darkInputCls}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={plan.price || ""}
                            onChange={(e) => updatePlan(pi, idx, { price: e.target.value })}
                            placeholder="₹999"
                            className={darkInputCls}
                          />
                          <input
                            type="text"
                            value={plan.period || "/month"}
                            onChange={(e) => updatePlan(pi, idx, { period: e.target.value })}
                            placeholder="/month"
                            className={darkInputCls}
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={plan.description || ""}
                          onChange={(e) => updatePlan(pi, idx, { description: e.target.value })}
                          placeholder="Plan description"
                          className={darkInputCls}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>
      )}

      {/* 8. TESTIMONIALS — ONLY Heading + live Testimonials preview */}
      {focusSection === "testimonials" && testSec && (
        <AdminCard
          title="Testimonials"
          subtitle="Live homepage renders this heading and your published testimonials."
          action={
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/admin/testimonials"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-4 py-2 text-xs font-bold text-orange-400 hover:border-orange-500/60"
              >
                Edit Testimonials <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              {SaveBtn}
            </div>
          }
        >
          <div>
            <label className={darkLabelCls}>Section Heading</label>
            <input
              type="text"
              value={testSec.title || ""}
              onChange={(e) => updateSection(testIdx, { title: e.target.value })}
              className={darkInputCls}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 border-t border-[#1F212B] pt-4">
            {testimonials.slice(0, 6).map((t) => (
              <div key={t._id} className="rounded-xl border border-[#232530] bg-[#0B0C10] p-4">
                <p className="text-xs text-slate-300 line-clamp-3">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-3 text-xs font-bold text-white">{t.name}</div>
                <div className="text-[10px] text-slate-500">{[t.role, t.company].filter(Boolean).join(" · ")}</div>
              </div>
            ))}
          </div>
        </AdminCard>
      )}

      {/* 9. QUOTE FORM (faq slot renders dark QuoteSection on live homepage!) */}
      {focusSection === "faq" && faqSec && (
        <AdminCard
          title="Quote Form Section"
          subtitle="Matches the dark inquiry & free quote form at the bottom of the homepage."
          action={SaveBtn}
        >
          <div>
            <label className={darkLabelCls}>Heading</label>
            <input
              type="text"
              value={faqSec.title || "Ready to Scale Your Digital Presence?"}
              onChange={(e) => updateSection(faqIdx, { title: e.target.value })}
              className={darkInputCls}
            />
          </div>
          <div>
            <label className={darkLabelCls}>Subtitle</label>
            <textarea
              rows={2}
              value={
                faqSec.description ||
                "Whether you have a question, feedback, or a new project idea, our team is ready to help."
              }
              onChange={(e) => updateSection(faqIdx, { description: e.target.value })}
              className={darkInputCls}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={darkLabelCls}>Office Location</label>
              <input
                type="text"
                value={faqSec.metadata?.office ?? "Bengaluru, Karnataka, India"}
                onChange={(e) => updateSectionMeta(faqIdx, { office: e.target.value })}
                className={darkInputCls}
              />
            </div>
            <div>
              <label className={darkLabelCls}>Contact Email</label>
              <input
                type="email"
                value={faqSec.metadata?.email ?? "hello@trackolab.com"}
                onChange={(e) => updateSectionMeta(faqIdx, { email: e.target.value })}
                className={darkInputCls}
              />
            </div>
          </div>
        </AdminCard>
      )}

      {/* Default View: One-Click Home Page Sections Control Grid */}
      {!focusSection && (
        <AdminCard
          title="Home Page Sections Control"
          subtitle="Show or hide any Home page section in one click, or click a section to edit."
          action={
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={pageId}
                onChange={(e) => setPageId(e.target.value)}
                className="rounded-xl border border-[#2A2D3A] bg-[#0B0C10] px-3.5 py-2 text-xs font-semibold text-white outline-none focus:border-orange-500"
              >
                {pages.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title} (/{p.slug})
                  </option>
                ))}
              </select>
              {SaveBtn}
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map((s, i) => {
              const info = SECTION_LABELS[s.type];
              const editHref =
                s.type === "hero" ? "/admin/banners" : `/admin/page-builder?section=${s.type}`;

              return (
                <div
                  key={s._id || `ctrl-${i}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#232530] bg-[#0B0C10] p-4 transition hover:border-[#343846]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <Link href={editHref} className="min-w-0 flex-1 group">
                      <div className="truncate text-sm font-bold text-white group-hover:text-orange-400 transition">
                        {info?.name || s.title || s.type}
                      </div>
                      <div className="mt-1 text-[11px] leading-snug text-slate-400 line-clamp-2">
                        {info?.desc || s.title}
                      </div>
                    </Link>

                    <button
                      type="button"
                      onClick={() => updateSection(i, { enabled: !s.enabled })}
                      aria-label="Toggle section visibility"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition cursor-pointer ${
                        s.enabled
                          ? "bg-orange-500 text-white"
                          : "border border-[#3A3E4F] bg-transparent text-transparent"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#1A1C24] pt-2.5 text-[10px] font-bold">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSection(i, -1)}
                        className="rounded p-1 text-slate-500 hover:bg-white/5 hover:text-white cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(i, 1)}
                        className="rounded p-1 text-slate-500 hover:bg-white/5 hover:text-white cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <span className="ml-1 font-mono text-slate-500">#{i + 1}</span>
                    </div>
                    <Link href={editHref} className="text-orange-400 hover:underline">
                      Edit →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </AdminCard>
      )}

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}

export default function PageBuilderPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs text-slate-500">Loading editor...</div>}>
      <PageBuilderInner />
    </Suspense>
  );
}
