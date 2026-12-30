"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  Check,
  Code2,
  Globe,
  Layers,
  Megaphone,
  Minus,
  Palette,
  Plus,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Target,
  TrendingUp,
  Users,
  Workflow,
} from "lucide-react";
import type { BannerItem, PageSectionItem } from "@/client/types";
import { HeroBanner } from "./HeroBanner";
import { LeadForm } from "./LeadForm";
import { TrustedCustomers } from "./TrustedCustomers";
import { PricingSection } from "./PricingSection";
import { QuoteSection } from "./QuoteSection";

const ICON_MAP: Record<string, React.ElementType> = {
  Layers,
  Code2,
  TrendingUp,
  Users,
  Briefcase,
  Globe,
  ShoppingBag,
  Workflow,
  Search,
  Target,
  Megaphone,
  Palette,
  Building2,
  Rocket,
  Settings,
  BarChart3,
  ShieldCheck,
};

const ICON_TINTS = [
  "bg-orange-50 text-orange-600",
  "bg-blue-50 text-blue-600",
  "bg-emerald-50 text-emerald-600",
  "bg-violet-50 text-violet-600",
  "bg-amber-50 text-amber-600",
  "bg-slate-100 text-slate-800",
];

const SERVICE_CARD_THEMES: Record<string, { bg: string; isDark: boolean; tag: string; btn: string }> = {
  default: { bg: "bg-white border-slate-200/80", isDark: false, tag: "bg-orange-50 text-orange-600", btn: "text-slate-900 hover:text-orange-600" },
  ocean: { bg: "bg-gradient-to-br from-sky-600 to-blue-800 border-blue-500/40", isDark: true, tag: "bg-white/15 text-sky-100", btn: "bg-white/15 text-white hover:bg-white/25" },
  berry: { bg: "bg-gradient-to-br from-fuchsia-600 to-purple-800 border-fuchsia-400/40", isDark: true, tag: "bg-white/15 text-fuchsia-100", btn: "bg-white/15 text-white hover:bg-white/25" },
  amber: { bg: "bg-gradient-to-br from-amber-500 to-orange-600 border-orange-400/40", isDark: true, tag: "bg-white/20 text-white", btn: "bg-white/15 text-white hover:bg-white/25" },
  teal: { bg: "bg-gradient-to-br from-teal-600 to-emerald-800 border-teal-400/40", isDark: true, tag: "bg-white/15 text-teal-100", btn: "bg-white/15 text-white hover:bg-white/25" },
  midnight: { bg: "bg-gradient-to-br from-slate-900 to-slate-950 border-slate-700", isDark: true, tag: "bg-orange-500/20 text-orange-300", btn: "bg-white/10 text-white hover:bg-orange-500" },
  warm: { bg: "bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200", isDark: false, tag: "bg-orange-500/15 text-orange-700", btn: "text-orange-600 hover:text-orange-700" },
};

function DynIcon({ name, className = "h-5 w-5" }: { name?: string; className?: string }) {
  const Icon = (name && ICON_MAP[name]) || Layers;
  return <Icon className={className} />;
}

export interface DynamicRenderContext {
  banners?: BannerItem[];
  products?: any[];
  services?: any[];
  industries?: any[];
  portfolio?: any[];
  caseStudies?: any[];
  testimonials?: any[];
  faqs?: any[];
  blogs?: any[];
}

export function DynamicSectionRenderer({
  sections,
  context,
}: {
  sections: PageSectionItem[];
  context: DynamicRenderContext;
}) {
  return (
    <div className="bg-white text-slate-900">
      {sections
        .filter((s) => s.enabled !== false)
        .map((section) => (
          <React.Fragment key={section._id || section.type}>
            <SingleSection section={section} context={context} />
            {section.type === "intro" && (
              <TrustedCustomers
                title={section.metadata?.trustedTitle || "Our Trusted Customers"}
                customers={section.metadata?.trustedCustomers}
              />
            )}
            {section.type === "cta" && (
              <section className="border-b border-slate-100 bg-white py-8 sm:py-10">
                <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
                  <PricingSection
                    products={context.products || []}
                    title={section.metadata?.pricingTitle || "Simple, Transparent Pricing"}
                    subtitle={
                      section.metadata?.pricingSubtitle ||
                      "Choose your product and switch between monthly or yearly billing."
                    }
                  />
                </div>
              </section>
            )}
          </React.Fragment>
        ))}
    </div>
  );
}

function SingleSection({
  section,
  context,
}: {
  section: PageSectionItem;
  context: DynamicRenderContext;
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const visibilityClass = `${section.showOnDesktop === false ? "lg:hidden" : ""} ${section.showOnMobile === false ? "hidden lg:block" : ""
    }`;

  if (section.type === "hero") {
    return (
      <div className={visibilityClass}>
        <HeroBanner banners={context.banners || []} />
      </div>
    );
  }

  if (section.type === "faq") {
    return (
      <div className={visibilityClass}>
        <QuoteSection
          title={section.title || "Ready to Scale Your Digital Presence?"}
          subtitle={
            section.description ||
            "Whether you have a question, feedback, or a new project idea, our team is ready to help."
          }
          office={section.metadata?.office || "Bengaluru, Karnataka, India"}
          email={section.metadata?.email || "hello@trackolab.com"}
        />
      </div>
    );
  }

  const sectionBg =
    section.type === "why_choose" ||
      section.type === "products" ||
      section.type === "testimonials"
      ? "bg-slate-50/70"
      : "bg-white";

  const productsList = context.products || [];
  const crmProduct = productsList.find((p) => p.slug?.includes("crm")) || productsList[0];

  return (
    <section
      className={`border-b border-slate-100 py-7 sm:py-9 ${section.type === "cta" ? "bg-slate-950 text-white border-none" : sectionBg
        } ${visibilityClass}`}
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
        {/* INTRO — About Trackolab split layout with equal-height image */}
        {section.type === "intro" && (() => {
          const cards = [...(section.cards || [])];
          return (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
              <div className="lg:col-span-6 flex">
                <div className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-lg">
                  <img
                    src={section.image || "/images/about-trackolab.jpg"}
                    alt={section.title || "About Trackolab"}
                    className="h-full w-full min-h-[260px] object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between">
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl leading-tight">
                    {section.title || "One Partner for Technology & Digital Growth"}
                  </h2>
                  {section.description && (
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                      {section.description}
                    </p>
                  )}

                  {cards.length > 0 && (
                    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {cards.slice(0, 4).map((card, i) => (
                        <div
                          key={i}
                          className="flex flex-col gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
                        >
                          <h3 className="text-sm font-bold text-slate-950 leading-tight">
                            {card.title}
                          </h3>
                          <p className="text-xs leading-relaxed text-slate-600">
                            {card.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6">
                  <Link
                    href="/blog/about-trackolab"
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                  >
                    Learn More About Us <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })()}

        {/* SERVICES — Dynamic Cards with Theme, Tag, Optional Bg Image & Button */}
        {section.type === "services" && (() => {
          const prefix = section.metadata?.headingPrefix || "";
          const highlight = section.metadata?.headingHighlight || "";
          const svcList = context.services || [];
          return (
            <>
              <div className="mx-auto max-w-2xl text-center">
                <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                  {prefix || highlight ? (
                    <>
                      {prefix}{" "}
                      <span className="text-orange-500">{highlight}</span>
                    </>
                  ) : (
                    section.title || "Everything You Need to Build & Grow"
                  )}
                </h2>
              </div>
              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {svcList.map((svc, i) => {
                  const t = SERVICE_CARD_THEMES[svc.theme || "default"] || SERVICE_CARD_THEMES.default;
                  const hasBgImg = !!svc.image;
                  const isDark = hasBgImg || t.isDark;
                  return (
                    <Link
                      key={svc._id || svc.slug}
                      href={svc.ctaHref || `/services/${svc.slug}`}
                      className={`group relative overflow-hidden rounded-2xl border p-6 shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between min-h-[210px] ${
                        hasBgImg ? "border-slate-800/40 bg-slate-900" : t.bg
                      }`}
                    >
                      {hasBgImg && (
                        <>
                          <img
                            src={svc.image}
                            alt={svc.name}
                            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/45" />
                        </>
                      )}

                      <div className="relative z-10">
                        <h3
                          className={`text-lg font-bold transition ${
                            isDark ? "text-white" : "text-slate-950 group-hover:text-orange-600"
                          }`}
                        >
                          {svc.name}
                        </h3>
                        <p
                          className={`mt-2 text-sm leading-relaxed line-clamp-3 ${
                            isDark ? "text-white/80" : "text-slate-600"
                          }`}
                        >
                          {svc.shortDescription}
                        </p>
                      </div>

                      <div className="relative z-10 mt-5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg text-xs font-bold transition ${
                            hasBgImg
                              ? "bg-white/15 px-3 py-1.5 text-white backdrop-blur-xs group-hover:bg-orange-500"
                              : isDark
                              ? `px-3 py-1.5 ${t.btn}`
                              : t.btn
                          }`}
                        >
                          {svc.ctaLabel || "Learn More"} <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          );
        })()}

        {/* PROCESS — "Get Up and Running in 3 Simple Steps" Nexus Visual Flow */}
        {section.type === "process" && (
          <>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                {section.title || "Get Up and Running in Simple Steps"}
              </h2>
              {section.description && (
                <p className="mt-3 text-sm sm:text-base text-slate-600">{section.description}</p>
              )}
            </div>
            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(section.cards || []).map((step, i) => (
                <div key={i} className="text-center">
                  <div className="mx-auto mb-4 flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 shadow-2xs">
                    {step.badge || `0${i + 1}`}
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-6 h-full flex flex-col items-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-slate-200 text-orange-500 shadow-2xs">
                      <span className="text-lg font-black">{i + 1}</span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-950">{step.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* PRODUCTS — Alternating Product Showcase Sections (CRM, HRMS & More) */}
        {section.type === "products" && productsList.length > 0 && (
          <div className="space-y-12">
            {productsList.map((prod, idx) => {
              const isCrm = prod.slug?.includes("crm") || idx === 0;
              const reversed = idx % 2 === 1;

              return (
                <div
                  key={prod._id || prod.slug}
                  className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14 min-h-[380px] py-4"
                >
                  {/* Product Visual (Real uploaded image OR crisp UI showcase mockup) */}
                  <div className={`lg:col-span-6 ${reversed ? "lg:order-2" : "lg:order-1"}`}>
                    {prod.heroImage ? (
                      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-lg">
                        <img
                          src={prod.heroImage}
                          alt={prod.name}
                          className="h-full w-full min-h-[360px] object-cover"
                        />
                      </div>
                    ) : isCrm ? (
                      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-slate-200/60 min-h-[360px] flex flex-col justify-between">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                            <span className="text-xs font-extrabold text-slate-900">
                              Trackolab CRM · Sales Pipeline
                            </span>
                          </div>
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            +38% Conversion
                          </span>
                        </div>
                        <div className="mt-5 grid grid-cols-3 gap-3">
                          {[
                            { stage: "New Leads", count: "24", val: "₹6.2L", color: "border-slate-200" },
                            { stage: "Qualified", count: "18", val: "₹9.4L", color: "border-orange-300" },
                            { stage: "Converted", count: "11", val: "₹12.8L", color: "border-emerald-300" },
                          ].map((col) => (
                            <div key={col.stage} className={`rounded-xl border ${col.color} bg-slate-50/70 p-3.5`}>
                              <div className="text-[10px] font-bold text-slate-500">{col.stage}</div>
                              <div className="mt-1 text-xl font-black text-slate-950">{col.count}</div>
                              <div className="text-[11px] font-semibold text-orange-600">{col.val}</div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-5 space-y-2.5">
                          {[
                            { name: "PropPulse Realty", src: "Meta Ads", status: "Qualified" },
                            { name: "EduScale Institute", src: "Google Ads", status: "Proposal Sent" },
                            { name: "CareFirst Clinics", src: "Organic SEO", status: "Converted" },
                          ].map((r) => (
                            <div
                              key={r.name}
                              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3 text-xs"
                            >
                              <div>
                                <div className="font-bold text-slate-900">{r.name}</div>
                                <div className="text-[10px] text-slate-400">Source: {r.src}</div>
                              </div>
                              <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                                {r.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6 sm:p-8 text-white shadow-xl shadow-slate-900/20 min-h-[360px] flex flex-col justify-between">
                        <div className="flex items-center justify-between border-b border-white/10 pb-4">
                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
                            <span className="text-xs font-extrabold text-white">
                              Trackolab HRMS · People Ops
                            </span>
                          </div>
                          <span className="rounded-md bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold text-orange-300">
                            98.2% Present
                          </span>
                        </div>
                        <div className="mt-5 grid grid-cols-3 gap-3">
                          {[
                            { label: "Total Staff", value: "128", sub: "Active" },
                            { label: "On Leave", value: "4", sub: "Approved" },
                            { label: "Payroll", value: "Ready", sub: "Verified" },
                          ].map((m) => (
                            <div key={m.label} className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                              <div className="text-[10px] font-semibold text-slate-400">{m.label}</div>
                              <div className="mt-1 text-xl font-black text-white">{m.value}</div>
                              <div className="text-[10px] text-orange-400 font-semibold">{m.sub}</div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
                          <div className="flex items-center justify-between text-[11px] mb-3">
                            <span className="font-semibold text-slate-300">Weekly Attendance Sync</span>
                            <span className="text-orange-400 font-bold">Mon – Sun</span>
                          </div>
                          <div className="flex items-end gap-2 h-28">
                            {[76, 84, 90, 88, 95, 92, 98].map((h, i) => (
                              <div key={i} className="flex-1 flex flex-col justify-end h-full">
                                <div
                                  className={`w-full rounded-t-md ${i === 6 ? "bg-orange-400" : "bg-white/25"}`}
                                  style={{ height: `${h}%` }}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Product Explanation + Book Free Demo */}
                  <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : "lg:order-2"}`}>
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl leading-tight">
                      {prod.name}
                    </h2>
                    {prod.tagline && (
                      <p className="mt-2 text-base font-semibold text-orange-600">
                        {prod.tagline}
                      </p>
                    )}
                    <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600">
                      {prod.description || prod.shortDescription}
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {(prod.features || []).slice(0, 4).map((f: any, fi: number) => (
                        <div
                          key={fi}
                          className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-2xs"
                        >
                          <Check className="h-4 w-4 text-orange-500 shrink-0" />
                          <span>{f.title}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/contact?type=demo&product=${prod.slug}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                      >
                        Book Free Demo <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href={
                          prod.slug?.includes("crm")
                            ? "/blog/trackolab-crm-guide"
                            : prod.slug?.includes("hrms")
                            ? "/blog/trackolab-hrms-guide"
                            : `/products/${prod.slug}`
                        }
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:border-slate-900 hover:bg-slate-50"
                      >
                        Explore {prod.name}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}

          </div>
        )}

        {/* WHY CHOOSE */}
        {section.type === "why_choose" && (
          <>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                {section.title}
              </h2>
              {section.description && (
                <p className="mt-3 text-sm sm:text-base text-slate-600">{section.description}</p>
              )}
            </div>
            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {(section.cards || []).map((card, i) => (
                <div key={i} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${ICON_TINTS[i % ICON_TINTS.length]}`}>
                    <DynIcon name={card.icon} />
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-slate-950">{card.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{card.description}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* TESTIMONIALS — Nexus 3-col White Cards */}
        {section.type === "testimonials" && (
          <>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                {section.title || "Loved by Growing Teams"}
              </h2>
            </div>
            <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
              {(context.testimonials || []).map((t, i) => (
                <div
                  key={t._id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex gap-0.5 text-amber-400">
                      {Array.from({ length: t.rating || 5 }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-700 font-medium">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 flex items-center gap-3 pt-4 border-t border-slate-100">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white ${i % 2 === 0 ? "bg-slate-900" : "bg-orange-500"
                        }`}
                    >
                      {String(t.name || "C").slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-950">{t.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {[t.role, t.company].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* STATS */}
        {section.type === "stats" && (
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {(section.cards || []).map((s, i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xs"
              >
                <div className="text-3xl sm:text-4xl font-black text-orange-500">{s.metric || s.badge}</div>
                <div className="mt-1 text-sm font-bold text-slate-950">{s.title}</div>
                {s.description && <div className="mt-0.5 text-xs text-slate-500">{s.description}</div>}
              </div>
            ))}
          </div>
        )}

        {/* FAQ — Nexus Clean Centered Accordion */}
        {section.type === "faq" && (
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              {section.title || "Have Questions? We Have Answers"}
            </h2>
            <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
              {(context.faqs || []).map((faq, i) => {
                const open = openFaq === i;
                return (
                  <div key={faq._id || i}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="flex w-full items-center justify-between py-5 text-left text-sm sm:text-base font-semibold text-slate-900 hover:text-orange-600 transition"
                    >
                      <span>{faq.question}</span>
                      {open ? (
                        <Minus className="h-4 w-4 text-orange-500 shrink-0 ml-4" />
                      ) : (
                        <Plus className="h-4 w-4 text-slate-400 shrink-0 ml-4" />
                      )}
                    </button>
                    {open && (
                      <div className="pb-5 text-sm leading-relaxed text-slate-600">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CTA — Nexus Dark Navy Centered Banner */}
        {section.type === "cta" && (() => {
          const btn0 = section.buttons?.[0] || { label: "Book Your Free Demo", href: "/contact?type=demo" };
          const btn1 = section.buttons?.[1] || { label: "Get a Quote", href: "/contact?type=quote" };
          return (
            <div className="mx-auto max-w-3xl text-center py-4">
              <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {section.title || "Ready to Transform How Your Team Works?"}
              </h2>
              {section.description && (
                <p className="mt-3 text-sm sm:text-base text-slate-300">{section.description}</p>
              )}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={btn0.href || "/contact?type=demo"}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                >
                  {btn0.label || "Book Your Free Demo"} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={btn1.href || "/contact?type=quote"}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  {btn1.label || "Get a Quote"}
                </Link>
              </div>
            </div>
          );
        })()}

        {/* CUSTOM RICH TEXT */}
        {section.type === "custom_rich_text" && (
          <div className="mx-auto max-w-4xl">
            <h2 className="text-3xl font-extrabold text-slate-950">{section.title}</h2>
            {section.metadata?.html && (
              <div
                className="prose prose-slate max-w-none mt-6"
                dangerouslySetInnerHTML={{ __html: String(section.metadata.html) }}
              />
            )}
          </div>
        )}

        {/* EMBEDDED CONTACT FORM */}
        {section.type === "contact_form" && (
          <div className="mx-auto max-w-2xl">
            <LeadForm title={section.title} subtitle={section.description} />
          </div>
        )}
      </div>
    </section>
  );
}
