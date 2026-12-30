"use client";

import React from "react";
import {
  Building2,
  GraduationCap,
  HeartPulse,
  ShoppingBag,
  Landmark,
  Cpu,
  Globe2,
  Layers,
  Shield,
  Zap,
} from "lucide-react";

const DEFAULT_CUSTOMERS = [
  { name: "PropPulse", sector: "Real Estate", icon: Building2 },
  { name: "EduScale", sector: "Education", icon: GraduationCap },
  { name: "CareFirst", sector: "Healthcare", icon: HeartPulse },
  { name: "UrbanKart", sector: "E-commerce", icon: ShoppingBag },
  { name: "FinEdge", sector: "FinTech", icon: Landmark },
  { name: "CloudNest", sector: "SaaS", icon: Cpu },
  { name: "GlobalLink", sector: "Logistics", icon: Globe2 },
  { name: "BuildRight", sector: "Infrastructure", icon: Layers },
  { name: "MedCore", sector: "Diagnostics", icon: Shield },
  { name: "VoltLabs", sector: "Startups", icon: Zap },
];

export interface TrustedCustomerItem {
  name: string;
  sector: string;
  logo?: string;
}

export function TrustedCustomers({
  title = "Our Trusted Customers",
  customers,
}: {
  title?: string;
  customers?: TrustedCustomerItem[];
}) {
  const list =
    Array.isArray(customers) && customers.length > 0
      ? customers.map((c, idx) => ({
          name: c.name,
          sector: c.sector,
          logo: c.logo || "",
          icon: DEFAULT_CUSTOMERS[idx % DEFAULT_CUSTOMERS.length].icon,
        }))
      : DEFAULT_CUSTOMERS.map((c) => ({ ...c, logo: "" }));
  const track = [...list, ...list];

  return (
    <section className="relative overflow-hidden border-b border-slate-100 bg-white py-6 sm:py-7">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
            {title}
          </p>
        </div>
      </div>

      {/* Seamless Edge-Faded Marquee */}
      <div className="relative mt-5 w-full overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-28 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-28 bg-gradient-to-l from-white to-transparent" />

        <div className="animate-tl-marquee flex items-center gap-6 sm:gap-10">
          {track.map((c, idx) => {
            const Icon = c.icon;
            return (
              <div
                key={`${c.name}-${idx}`}
                className="group flex shrink-0 items-center gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/50 px-5 py-3 transition hover:border-orange-300 hover:bg-white hover:shadow-sm"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white border border-slate-200/80 text-slate-400 transition group-hover:border-orange-200 group-hover:bg-orange-50 group-hover:text-orange-500">
                  {c.logo ? (
                    <img
                      src={c.logo}
                      alt={c.name}
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </div>
                <div className="text-left leading-tight">
                  <div className="text-sm font-extrabold tracking-tight text-slate-600 transition group-hover:text-slate-950">
                    {c.name}
                  </div>
                  <div className="text-[10px] font-medium text-slate-400">
                    {c.sector}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
