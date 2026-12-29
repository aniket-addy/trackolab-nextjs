"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import type { GlobalSettingsData, NavItem } from "@/client/types";

const DEFAULT_NAV: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
];

export function SiteHeader({
  settings,
  menuItems,
}: {
  settings?: GlobalSettingsData | null;
  menuItems?: NavItem[] | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = menuItems && menuItems.length > 0 ? menuItems : DEFAULT_NAV;
  const companyName = settings?.general?.companyName || "Trackolab";
  const logo = settings?.general?.logo || "";
  const sticky = settings?.header?.sticky !== false;
  const primaryLabel = settings?.header?.primaryCtaLabel || "Get a Quote";
  const primaryHref = settings?.header?.primaryCtaHref || "/contact?type=quote";
  const secondaryLabel = settings?.header?.secondaryCtaLabel || "Book a Demo";
  const secondaryHref = settings?.header?.secondaryCtaHref || "/contact?type=demo";

  return (
    <>
    <header
      className={`${sticky ? "sticky top-0" : "relative"
        } z-50 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md`}
    >
      <div className="mx-auto flex h-14 lg:h-20 w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10 xl:px-12">
        {/* Brand */}
        <Link href="/" className="flex items-center shrink-0">
          <img
            src={logo || "/images/trackolab-logo.png"}
            alt={companyName}
            className="h-7 sm:h-8 lg:h-9 w-auto object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {items.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-orange-50 hover:text-orange-600"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <Link
            href={secondaryHref}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-slate-900 hover:bg-slate-50"
          >
            {secondaryLabel}
          </Link>
          <Link
            href={primaryHref}
            className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
          >
            {primaryLabel}
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden rounded-lg p-2 text-slate-700 hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
    </header>

      {/* Mobile Slide-Over Drawer (50% width, content height, smooth animation) */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden flex justify-end items-start transition-opacity duration-300 ${
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!mobileOpen}
      >
        {/* Backdrop — tap to close */}
        <div
          className="absolute inset-0 bg-slate-900/35 backdrop-blur-[2px]"
          onClick={() => setMobileOpen(false)}
        />

        {/* 50% Width, Auto Content-Height Drawer Panel */}
        <div
          className={`relative z-10 flex h-fit max-h-[90vh] w-1/2 min-w-[210px] max-w-[300px] flex-col rounded-bl-3xl bg-white shadow-2xl border-l border-b border-slate-200 overflow-hidden transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex h-14 items-center justify-between border-b border-slate-100 px-4 shrink-0">
            <span className="text-sm font-bold text-slate-900">Menu</span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
              aria-label="Close Menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="overflow-y-auto px-4 py-2">
            <div className="flex flex-col divide-y divide-slate-100">
              {items.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-sm font-semibold text-slate-900 hover:text-orange-600 transition"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 p-4 flex flex-col gap-2 shrink-0">
            <Link
              href={secondaryHref}
              onClick={() => setMobileOpen(false)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-center text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              {secondaryLabel}
            </Link>
            <Link
              href={primaryHref}
              onClick={() => setMobileOpen(false)}
              className="w-full rounded-xl bg-orange-500 px-3 py-2 text-center text-xs font-bold text-white hover:bg-orange-600"
            >
              {primaryLabel}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
