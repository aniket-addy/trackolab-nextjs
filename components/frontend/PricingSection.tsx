"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";

const YEARLY_DISCOUNT = 0.2; // 20% off billed yearly

function parseNumericPrice(raw?: string): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^\d.]/g, "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

interface DropOption {
  value: string;
  label: string;
  badge?: string;
}

/**
 * Sleek dark pill switcher with an organic rising "drop" bump + glowing dot
 * above the active option (inspired by liquid tab bar UI).
 */
function DropToggleBar({
  options,
  value,
  onChange,
}: {
  options: DropOption[];
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="relative inline-flex items-center rounded-full bg-[#111318] px-2 py-1.5 shadow-lg shadow-slate-900/20">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`relative flex items-center justify-center rounded-full px-6 py-2.5 text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${active
              ? "bg-white/[0.11] ring-1 ring-orange-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
              : "hover:bg-white/[0.04]"
              }`}
          >
            {/* Full-Width Organic Rising Drop Crest + Glowing Dot */}
            {active && (
              <span
                className="pointer-events-none absolute -top-[17px] left-1/2 -translate-x-1/2 w-[92%] max-w-[110px] flex flex-col items-center"
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 120 18"
                  preserveAspectRatio="none"
                  fill="none"
                  className="block w-full h-[18px]"
                >
                  <path
                    d="M0 18C24 18 36 2 60 2C84 2 96 18 120 18H0Z"
                    fill="#111318"
                  />
                </svg>
                <span className="absolute top-[5px] h-1.5 w-1.5 rounded-full bg-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.95)]" />
              </span>
            )}

            <span
              className={`relative z-10 inline-flex items-center gap-1.5 transition-colors ${active ? "text-orange-400" : "text-slate-300 hover:text-white"
                }`}
            >
              {opt.label}
              {opt.badge && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${active
                    ? "bg-orange-500/25 text-orange-300"
                    : "bg-white/10 text-emerald-300"
                    }`}
                >
                  {opt.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function PricingSection({
  products,
  title = "Simple, Transparent Pricing",
  subtitle = "Choose your product and switch between monthly or yearly billing.",
}: {
  products: any[];
  title?: string;
  subtitle?: string;
}) {
  const validProducts = (products || []).filter(
    (p) => Array.isArray(p.pricingPlans) && p.pricingPlans.length > 0
  );
  const [selectedSlug, setSelectedSlug] = useState<string>(validProducts[0]?.slug || "");
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  if (validProducts.length === 0) return null;

  const activeProduct =
    validProducts.find((p) => p.slug === selectedSlug) || validProducts[0];

  const productOptions: DropOption[] = validProducts.map((p) => ({
    value: p.slug,
    label: p.name,
  }));

  const billingOptions: DropOption[] = [
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly", badge: "-20%" },
  ];

  return (
    <div className="pt-2">
      <div className="mx-auto max-w-2xl text-center">
        <h3 className="text-3xl font-extrabold tracking-tight text-slate-950">
          {title}
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          {subtitle}
        </p>

        {/* Liquid Drop Toggle Bars */}
        <div className="mt-9 flex flex-col items-center gap-6 sm:flex-row sm:justify-center sm:gap-6">
          <DropToggleBar
            options={productOptions}
            value={activeProduct.slug}
            onChange={(val) => setSelectedSlug(val)}
          />
          <DropToggleBar
            options={billingOptions}
            value={billing}
            onChange={(val) => setBilling(val as "monthly" | "yearly")}
          />
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {(activeProduct.pricingPlans || []).map((plan: any, i: number) => {
          const baseMonthly = parseNumericPrice(plan.price);
          const isCustom = baseMonthly === null;
          const discountedMonthly = baseMonthly ? baseMonthly * (1 - YEARLY_DISCOUNT) : null;
          const annualTotal = discountedMonthly ? discountedMonthly * 12 : null;

          const displayPrice = isCustom
            ? plan.price
            : billing === "yearly" && discountedMonthly
              ? formatInr(discountedMonthly)
              : plan.price;

          const baseHref = plan.ctaHref || `/contact?type=demo&product=${activeProduct.slug}`;
          const sep = baseHref.includes("?") ? "&" : "?";
          const ctaHref = `${baseHref}${sep}plan=${encodeURIComponent(plan.name)}&billing=${billing}`;

          return (
            <div
              key={`${activeProduct.slug}-${plan.name}-${i}`}
              className={`rounded-2xl bg-white p-7 flex flex-col justify-between transition ${plan.highlighted
                ? "border-2 border-orange-500 shadow-lg"
                : "border border-slate-200 shadow-2xs"
                }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-slate-950">{plan.name}</h4>
                  {plan.highlighted && (
                    <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
                      Popular
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl font-black text-slate-950 tabular-nums">
                    {displayPrice}
                  </span>
                  {!isCustom && (
                    <span className="text-xs text-slate-500">{plan.period || "/month"}</span>
                  )}
                </div>

                {!isCustom && billing === "yearly" && annualTotal ? (
                  <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                    Billed {formatInr(annualTotal)}/year (Save 20%)
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-slate-400">
                    {isCustom ? "Tailored to your organization" : "Billed monthly · cancel anytime"}
                  </p>
                )}

                <p className="mt-2.5 text-xs text-slate-500">{plan.description}</p>

                <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                  {(plan.features || []).map((ft: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                      <span>{ft}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={ctaHref}
                className={`mt-6 block w-full rounded-xl py-2.5 text-center text-xs font-bold transition ${plan.highlighted
                  ? "bg-orange-500 text-white hover:bg-orange-600"
                  : "bg-slate-100 text-slate-900 hover:bg-slate-900 hover:text-white"
                  }`}
              >
                {plan.ctaLabel || "Get Started"}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
