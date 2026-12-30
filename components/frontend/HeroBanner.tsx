"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, PlayCircle, Star } from "lucide-react";
import type { BannerItem } from "@/client/types";

const DEFAULT_DECK_CARDS = [
  {
    key: "hrms",
    title: "Trackolab HRMS",
    image: "/images/trackolab-hrms.webp",
    buttonHref: "/products/hrms-software",
    buttonText: "Explore HRMS",
    bgStyle:
      "radial-gradient(circle at 85% 15%, rgba(249,115,22,0.55) 0%, transparent 45%), radial-gradient(circle at 20% 85%, rgba(124,58,237,0.5) 0%, transparent 50%), linear-gradient(155deg, #0b0714 0%, #160c28 55%, #09090b 100%)",
  },
  {
    key: "crm",
    title: "Trackolab CRM",
    image: "/images/trackolab-crm.jpg",
    buttonHref: "/products/crm-software",
    buttonText: "Explore CRM",
    bgStyle:
      "radial-gradient(circle at 80% 10%, rgba(249,115,22,0.72) 0%, transparent 45%), radial-gradient(circle at 75% 80%, rgba(109,40,217,0.75) 0%, transparent 55%), linear-gradient(160deg, #09090b 0%, #12091c 60%, #09090b 100%)",
  },
  {
    key: "web",
    title: "Custom Websites & Apps",
    image: "",
    buttonHref: "/services/business-website-development",
    buttonText: "Explore Websites",
    bgStyle:
      "radial-gradient(circle at 20% 20%, rgba(56,189,248,0.45) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(249,115,22,0.6) 0%, transparent 50%), linear-gradient(155deg, #070b14 0%, #0f172a 55%, #09090b 100%)",
  },
];

export function HeroBanner({ banners }: { banners: BannerItem[] }) {
  const banner = (banners?.[0] || {}) as BannerItem & { deckCards?: any[] };
  const title =
    banner?.title || "OUR DIGITAL PRODUCTS CRM & HRMS";
  const description =
    banner?.description ||
    "From CRM & HRMS platforms to custom web engineering and ROI-driven Google & Meta Ads — Trackolab powers every stage of your digital business.";

  // Merge live DB deckCards cleanly over defaults (image + heading + button only)
  const cards = DEFAULT_DECK_CARDS.map((def, i) => {
    const dbCard = banner.deckCards?.[i];
    if (!dbCard) return def;
    return {
      ...def,
      title: dbCard.title || def.title,
      image: dbCard.image || def.image,
      buttonText: dbCard.buttonText || def.buttonText,
      buttonHref: dbCard.buttonHref || def.buttonHref,
    };
  });

  const primaryBtn = banner.buttons?.[0] || {
    label: "Book a Demo",
    href: "/contact?type=demo",
    bgColor: "#F97316",
    textColor: "#FFFFFF",
  };
  const secondaryBtn = banner.buttons?.[1] || {
    label: "Explore Products",
    href: "/products",
    bgColor: "#FFFFFF",
    textColor: "#0F172A",
  };

  const isDarkTheme =
    banner.textColor?.toLowerCase() === "#ffffff" ||
    banner.backgroundColor?.toLowerCase() === "#09090b" ||
    banner.backgroundColor?.toLowerCase() === "#050a18";

  const [activeIdx, setActiveIdx] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % cards.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [paused, cards.length]);

  const ctaAndProof = (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={primaryBtn.href || "/contact?type=demo"}
          style={{
            backgroundColor: primaryBtn.bgColor || "#F97316",
            color: primaryBtn.textColor || "#FFFFFF",
          }}
          className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-sm transition hover:opacity-90"
        >
          {primaryBtn.label || "Book a Demo"} <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href={secondaryBtn.href || "/products"}
          style={{
            backgroundColor: secondaryBtn.bgColor || "#FFFFFF",
            color: secondaryBtn.textColor || "#0F172A",
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 px-5 py-3 text-sm font-semibold shadow-2xs transition hover:opacity-90"
        >
          <PlayCircle className="h-4 w-4 opacity-70" />
          {secondaryBtn.label || "Explore Products"}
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
            <span className={`ml-1 text-xs font-bold ${isDarkTheme ? "text-white" : "text-slate-900"}`}>
              4.9/5
            </span>
          </div>
          <p className={`text-[11px] ${isDarkTheme ? "text-slate-300" : "text-slate-500"}`}>
            CRM · HRMS · Custom Websites
          </p>
        </div>
      </div>
    </>
  );

  return (
    <section
      className="relative overflow-hidden border-b border-slate-100 pt-5 pb-10 sm:pt-7 sm:pb-12 lg:py-0 lg:min-h-[calc(100vh-80px)] lg:flex lg:items-center"
      style={{
        backgroundColor: banner.backgroundColor || "#FFFFFF",
        backgroundImage: banner.backgroundImage
          ? `url(${banner.backgroundImage})`
          : `linear-gradient(135deg, ${banner.gradientFrom || "#F8FAFC"} 0%, ${banner.gradientTo || "#FFFFFF"} 60%)`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        color: banner.textColor || "#0F172A",
      }}
    >
      {banner.backgroundImage && (
        <div className="absolute inset-0 bg-slate-950/50" />
      )}

      <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left Copy */}
          <div className="lg:col-span-5">
            <h1
              className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[52px] leading-[1.08]"
              style={{ color: banner.backgroundImage ? "#FFFFFF" : banner.textColor || "#0F172A" }}
            >
              {title}
            </h1>

            <p
              className="mt-5 text-base leading-relaxed max-w-lg"
              style={{
                color: banner.backgroundImage
                  ? "rgba(255,255,255,0.85)"
                  : isDarkTheme
                  ? "rgba(255,255,255,0.78)"
                  : "#475569",
              }}
            >
              {description}
            </p>

            <div className="hidden lg:block mt-8">{ctaAndProof}</div>
          </div>

          {/* Right Side — 3-Card Overlapping Glowing Deck OR Uploaded Hero Image */}
          <div
            className="lg:col-span-7 flex flex-col items-center"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {banner.desktopImage ? (
              <div className="w-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl">
                <img
                  src={banner.desktopImage}
                  alt={title}
                  className="w-full max-h-[460px] object-cover"
                />
              </div>
            ) : (
              <div className="relative h-[340px] sm:h-[400px] w-full max-w-[340px] sm:max-w-[580px] mx-auto flex items-center justify-center">
                {cards.map((card, i) => {
                  const offset = (i - activeIdx + cards.length) % cards.length;
                  const isCenter = offset === 0;
                  const isRight = offset === 1;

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
                      style={{
                        background: card.image ? undefined : card.bgStyle,
                      }}
                      className={`absolute overflow-hidden w-[224px] sm:w-[290px] h-[315px] sm:h-[370px] rounded-3xl border border-white/15 p-4 sm:p-5 text-white flex flex-col justify-end transition-all duration-500 ease-out select-none ${
                        isCenter ? "" : "cursor-pointer"
                      } ${positionClass}`}
                    >
                      {card.image && (
                        <>
                          <img
                            src={card.image}
                            alt={card.title || card.buttonText || "Trackolab showcase"}
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />
                        </>
                      )}

                      <div className="relative z-10 space-y-2.5">
                        {card.title && (
                          <h3 className="text-lg sm:text-xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm">
                            {card.title}
                          </h3>
                        )}
                        {isCenter && (
                          <Link
                            href={card.buttonHref}
                            className="inline-flex w-full items-center justify-between rounded-xl border border-white/25 bg-white/15 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-orange-500 hover:border-orange-400"
                          >
                            <span>{card.buttonText}</span>
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Mobile only */}
        <div className="mt-8 lg:hidden">{ctaAndProof}</div>
      </div>
    </section>
  );
}
