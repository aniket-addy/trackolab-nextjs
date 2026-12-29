"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  PlayCircle,
  Star,
  Users,
  Briefcase,
  Globe,
} from "lucide-react";
import type { BannerItem } from "@/client/types";

const DECK_CARDS = [
  {
    key: "hrms",
    tag: "Product 02",
    title: "Trackolab HRMS",
    subtitle: "Attendance, Leave & Payroll-Ready Operations",
    metric: "98.2%",
    metricLabel: "Attendance Sync · -60% Admin Time",
    href: "/products/hrms-software",
    cta: "Explore HRMS",
    icon: Briefcase,
    bgStyle:
      "radial-gradient(circle at 85% 15%, rgba(249,115,22,0.55) 0%, transparent 45%), radial-gradient(circle at 20% 85%, rgba(124,58,237,0.5) 0%, transparent 50%), linear-gradient(155deg, #0b0714 0%, #160c28 55%, #09090b 100%)",
  },
  {
    key: "crm",
    tag: "Product 01",
    title: "Trackolab CRM",
    subtitle: "Sales Pipelines, Leads & UTM Attribution",
    metric: "₹18.4L",
    metricLabel: "Active Pipeline · +38% Conversion",
    href: "/products/crm-software",
    cta: "Explore CRM",
    icon: Users,
    bgStyle:
      "radial-gradient(circle at 80% 10%, rgba(249,115,22,0.72) 0%, transparent 45%), radial-gradient(circle at 75% 80%, rgba(109,40,217,0.75) 0%, transparent 55%), linear-gradient(160deg, #09090b 0%, #12091c 60%, #09090b 100%)",
  },
  {
    key: "web",
    tag: "Custom Service",
    title: "Custom Websites & Apps",
    subtitle: "Fast Next.js Websites, E-commerce & Automation",
    metric: "99+",
    metricLabel: "Performance & SEO Architecture",
    href: "/services/business-website-development",
    cta: "Build Yours",
    icon: Globe,
    bgStyle:
      "radial-gradient(circle at 20% 20%, rgba(56,189,248,0.45) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(249,115,22,0.6) 0%, transparent 50%), linear-gradient(155deg, #070b14 0%, #0f172a 55%, #09090b 100%)",
  },
];

export function HeroBanner({ banners }: { banners: BannerItem[] }) {
  const banner = banners?.[0];
  const title =
    banner?.title || "Two Powerful Products. One Platform for Modern Teams.";
  const description =
    banner?.description ||
    "Unify sales with Trackolab CRM and team operations with Trackolab HRMS — backed by custom software development and growth marketing.";

  const [activeIdx, setActiveIdx] = useState(1); // CRM centered by default
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % DECK_CARDS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [paused]);

  const ctaAndProof = (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/contact?type=demo"
          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
        >
          Book a Demo <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
        >
          <PlayCircle className="h-4 w-4 text-slate-500" />
          Explore Products
        </Link>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <div className="flex -space-x-2">
          {["RV", "NK", "AS", "PM"].map((init, i) => (
            <div
              key={init}
              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white ${
                i % 2 === 0 ? "bg-slate-900" : "bg-orange-500"
              }`}
            >
              {init}
            </div>
          ))}
        </div>
        <div>
          <div className="flex items-center gap-0.5 text-amber-400">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className="h-3.5 w-3.5 fill-current" />
            ))}
            <span className="ml-1 text-xs font-bold text-slate-900">4.9/5</span>
          </div>
          <p className="text-[11px] text-slate-500">
            CRM · HRMS · Custom Websites
          </p>
        </div>
      </div>
    </>
  );

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white border-b border-slate-100 pt-5 pb-10 sm:pt-7 sm:pb-12 lg:py-0 lg:min-h-[calc(100vh-80px)] lg:flex lg:items-center">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left Copy */}
          <div className="lg:col-span-5">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[52px] leading-[1.08]">
              {title}
            </h1>

            <p className="mt-5 text-base leading-relaxed text-slate-600 max-w-lg">
              {description}
            </p>

            {/* Desktop only */}
            <div className="hidden lg:block mt-8">{ctaAndProof}</div>
          </div>

          {/* Right Side — 3-Card Overlapping Glowing Depth Deck */}
          <div
            className="lg:col-span-7 flex flex-col items-center"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="relative h-[340px] sm:h-[400px] w-full max-w-[340px] sm:max-w-[580px] mx-auto flex items-center justify-center">
              {DECK_CARDS.map((card, i) => {
                const offset = (i - activeIdx + DECK_CARDS.length) % DECK_CARDS.length;
                // 0 = center front, 1 = right peek, 2 = left peek
                const isCenter = offset === 0;
                const isRight = offset === 1;
                const Icon = card.icon;

                const positionClass = isCenter
                  ? "z-30 translate-x-0 scale-100 opacity-100 shadow-2xl shadow-orange-950/30"
                  : isRight
                  ? "z-10 translate-x-[34%] sm:translate-x-[52%] scale-[0.84] sm:scale-[0.86] opacity-85 sm:opacity-90 hover:opacity-100"
                  : "z-10 -translate-x-[34%] sm:-translate-x-[52%] scale-[0.84] sm:scale-[0.86] opacity-85 sm:opacity-90 hover:opacity-100";

                return (
                  <div
                    key={card.key}
                    onClick={() => {
                      if (!isCenter) setActiveIdx(i);
                    }}
                    style={{ background: card.bgStyle }}
                    className={`absolute w-[224px] sm:w-[290px] h-[315px] sm:h-[370px] rounded-3xl border border-white/15 p-5 sm:p-7 text-white flex flex-col justify-between transition-all duration-500 ease-out select-none ${
                      isCenter ? "" : "cursor-pointer"
                    } ${positionClass}`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-widest text-white/65">
                          {card.tag}
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-orange-300 backdrop-blur-xs">
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>

                      <h2 className="mt-6 text-2xl sm:text-[26px] font-extrabold leading-tight tracking-tight text-white">
                        {card.title}
                      </h2>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-white/75">
                        {card.subtitle}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 backdrop-blur-xs">
                        <div className="text-2xl font-black text-white tabular-nums">
                          {card.metric}
                        </div>
                        <div className="text-[11px] text-orange-200/90 font-medium">
                          {card.metricLabel}
                        </div>
                      </div>

                      {isCenter ? (
                        <Link
                          href={card.href}
                          className="inline-flex w-full items-center justify-between rounded-xl bg-white/15 border border-white/20 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-orange-500 hover:border-orange-400"
                        >
                          <span>{card.cta}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      ) : (
                        <div className="text-center text-[11px] font-semibold text-white/60">
                          Click to preview
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

        {/* Mobile only: Buttons + Social Proof shown BELOW the 3-card deck */}
        <div className="mt-8 lg:hidden">{ctaAndProof}</div>
      </div>
    </section>
  );
}
