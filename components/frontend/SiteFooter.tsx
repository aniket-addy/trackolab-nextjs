"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { GlobalSettingsData } from "@/client/types";

export function SiteFooter({
  settings,
  footerMenus,
}: {
  settings?: GlobalSettingsData | null;
  footerMenus?: Array<{ location: string; title: string; items: Array<{ label: string; href: string }> }>;
}) {

  const companyName = settings?.general?.companyName || "Trackolab";
  const description =
    settings?.footer?.description ||
    "Technology and digital growth partner helping businesses manage operations, build software, and scale online revenue.";
  const copyright =
    settings?.footer?.copyrightText || `© ${new Date().getFullYear()} ${companyName}. All rights reserved.`;
  const phone = settings?.general?.phone || "+91 98765 43210";
  const contactEmail = settings?.general?.email || "hello@trackolab.com";
  const address = settings?.general?.address || "Bengaluru, Karnataka, India";

  const columns =
    footerMenus && footerMenus.length > 0
      ? footerMenus
      : [
          {
            location: "footer_products",
            title: "Products",
            items: [
              { label: "CRM Software", href: "/products/crm-software" },
              { label: "HRMS Software", href: "/products/hrms-software" },
            ],
          },
          {
            location: "footer_services",
            title: "Services",
            items: [
              { label: "Website Development", href: "/services/business-website-development" },
              { label: "Custom Software", href: "/services/custom-software-development" },
              { label: "SEO Services", href: "/services/seo-services" },
              { label: "Google Ads", href: "/services/google-ads" },
              { label: "Meta Ads", href: "/services/meta-ads" },
            ],
          },
          {
            location: "footer_company",
            title: "Company",
            items: [
              { label: "About Us", href: "/about" },
              { label: "Industries", href: "/industries" },
              { label: "Portfolio", href: "/portfolio" },
              { label: "Blog", href: "/blog" },
              { label: "Contact Us", href: "/contact" },
            ],
          },
        ];

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center rounded-xl bg-white/95 px-3 py-1.5">
              <img
                src={settings?.general?.logo || "/images/trackolab-logo.png"}
                alt={companyName}
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {description}
            </p>
            <div className="mt-6 space-y-2.5 text-sm text-slate-400">
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-orange-400 shrink-0" />
                <span>{phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-orange-400 shrink-0" />
                <span>{contactEmail}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-orange-400 shrink-0" />
                <span>{address}</span>
              </div>
            </div>
          </div>

          {/* Dynamic Menu Columns */}
          {columns.slice(0, 3).map((col) => (
            <div key={col.location}>
              <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {col.items.map((item) => (
                  <li key={`${col.location}-${item.href}`}>
                    <Link
                      href={item.href}
                      className="text-sm text-slate-400 transition hover:text-orange-400"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>{copyright}</p>
          <div className="flex items-center gap-5">
            <Link href="/contact" className="hover:text-slate-300">
              Support
            </Link>
            <Link href="/admin" className="hover:text-orange-400">
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
