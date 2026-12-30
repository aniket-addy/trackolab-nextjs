"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  Package,
  Wrench,
  BookOpen,
  Users,
  CreditCard,
  Mail,
  FolderOpen,
  Settings,
  Shield,
  History,
  DatabaseBackup,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ChevronRight,
  Blocks,
  Image as ImageIcon,
  FileText,
  Building2,
  Briefcase,
  Quote,
  HelpCircle,
  ClipboardList,
  Search,
  Navigation,
  Tags,
  Moon,
  Sun,
  Award,
  CreditCard as PricingIcon,
} from "lucide-react";
import { api } from "@/client/api";

const PRIMARY_NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Home", href: "/admin/page-builder", icon: Globe, hasSub: true },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Services", href: "/admin/services", icon: Wrench },
  { label: "Blog", href: "/admin/blog", icon: BookOpen },
  { label: "Leads", href: "/admin/leads", icon: Users },
  { label: "Forms", href: "/admin/forms", icon: ClipboardList },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Email", href: "/admin/email", icon: Mail },
  { label: "Media", href: "/admin/media", icon: FolderOpen },
  { label: "SEO", href: "/admin/seo", icon: Search },
  { label: "Footer & Nav", href: "/admin/header-footer", icon: Navigation },
  { label: "Users & Roles", href: "/admin/users", icon: Shield },
  { label: "Activity Logs", href: "/admin/logs", icon: History },
  { label: "Backups", href: "/admin/backups", icon: DatabaseBackup },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

const HOME_SUB_NAV = [
  { label: "Sections Control", href: "/admin/page-builder", section: "", icon: Blocks },
  { label: "Hero Banner", href: "/admin/banners", section: "hero", icon: ImageIcon },
  { label: "About Trackolab", href: "/admin/page-builder?section=intro", section: "intro", icon: FileText },
  { label: "Trusted Customers", href: "/admin/page-builder?section=trusted", section: "trusted", icon: Award },
  { label: "Products (CRM/HRMS)", href: "/admin/page-builder?section=products", section: "products", icon: Package },
  { label: "Services", href: "/admin/page-builder?section=services", section: "services", icon: Wrench },
  { label: "Why Choose", href: "/admin/page-builder?section=why_choose", section: "why_choose", icon: Briefcase },
  { label: "CTA Banner", href: "/admin/page-builder?section=cta", section: "cta", icon: Building2 },
  { label: "Pricing", href: "/admin/page-builder?section=pricing", section: "pricing", icon: PricingIcon },
  { label: "Testimonials", href: "/admin/page-builder?section=testimonials", section: "testimonials", icon: Quote },
  { label: "Quote Form", href: "/admin/page-builder?section=faq", section: "faq", icon: HelpCircle },
];

const PAGE_TITLES: Record<string, string> = {
  "/admin": "Dashboard — Overview",
  "/admin/page-builder": "Home — Sections Control",
  "/admin/banners": "Home — Hero Banner",
  "/admin/pages": "Home — All Pages",
  "/admin/products": "Products — CRM & HRMS",
  "/admin/services": "Services — Management",
  "/admin/industries": "Home — Industries",
  "/admin/portfolio": "Home — Portfolio & Case Studies",
  "/admin/blog": "Blog — Articles CMS",
  "/admin/categories": "Blog — Categories & Tags",
  "/admin/testimonials": "Home — Testimonials",
  "/admin/faqs": "Home — FAQs",
  "/admin/leads": "Leads — CRM",
  "/admin/forms": "Forms — Builder",
  "/admin/payments": "Payments — Gateways & History",
  "/admin/email": "Settings — Email & SMTP",
  "/admin/media": "Media Library",
  "/admin/seo": "Settings — SEO & Tracking",
  "/admin/header-footer": "Footer & Navigation Menus",
  "/admin/users": "Users & Roles (RBAC)",
  "/admin/logs": "Activity & Audit Logs",
  "/admin/backups": "Backup & Restore",
  "/admin/settings": "Settings — General & Theme",
  "/admin/analytics": "Analytics Overview",
};

function HomeSubSidebarLinks({
  dark,
  pathname,
  mobile = false,
}: {
  dark: boolean;
  pathname: string;
  mobile?: boolean;
}) {
  const searchParams = useSearchParams();
  const activeSection = searchParams.get("section") || "";

  return (
    <>
      {HOME_SUB_NAV.map((sub) => {
        const active =
          sub.href === "/admin/banners"
            ? pathname === "/admin/banners"
            : pathname === "/admin/page-builder" && activeSection === sub.section;

        if (mobile) {
          return (
            <Link
              key={sub.href}
              href={sub.href}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                active
                  ? "border-orange-500 bg-orange-500 text-white"
                  : "border-[#2A2D3A] bg-[#13141B] text-slate-300"
              }`}
            >
              {sub.label}
            </Link>
          );
        }

        return (
          <Link
            key={sub.href}
            href={sub.href}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition border ${
              active
                ? "border-orange-500/60 bg-orange-500/10 text-orange-400"
                : dark
                ? "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
                : "border-transparent text-slate-600 hover:bg-white hover:text-slate-900"
            }`}
          >
            <sub.icon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{sub.label}</span>
          </Link>
        );
      })}
    </>
  );
}

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("trackolab_admin_theme");
    if (saved === "light") setDark(false);
  }, []);

  function toggleTheme() {
    setDark((prev) => {
      const next = !prev;
      localStorage.setItem("trackolab_admin_theme", next ? "dark" : "light");
      return next;
    });
  }

  const showHomeSub = [
    "/admin/page-builder",
    "/admin/banners",
    "/admin/pages",
    "/admin/industries",
    "/admin/portfolio",
    "/admin/categories",
    "/admin/testimonials",
    "/admin/faqs",
  ].includes(pathname);

  const pageTitle = PAGE_TITLES[pathname] || "Trackolab Admin";

  async function handleLogout() {
    await api.post("/api/auth/logout");
    router.push("/admin/login");
    router.refresh();
  }

  const primarySidebar = (
    <div
      className={`flex h-full flex-col border-r ${
        dark ? "bg-[#0B0B0F] border-[#1F212B] text-slate-300" : "bg-white border-slate-200 text-slate-700"
      }`}
    >
      {/* Brand */}
      <div
        className={`flex h-16 items-center justify-between px-4 border-b ${
          dark ? "border-[#1F212B]" : "border-slate-200"
        }`}
      >
        <Link href="/admin" className="inline-flex items-center rounded-lg bg-white/95 px-2.5 py-1">
          <img
            src="/images/trackolab-logo.png"
            alt="Trackolab"
            className="h-6 w-auto object-contain"
          />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="px-2.5 mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
          Workspace
        </div>
        <div className="space-y-1">
          {PRIMARY_NAV.map((item) => {
            const isHomeActive = item.href === "/admin/page-builder" && showHomeSub;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href || isHomeActive;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
                  isActive
                    ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20"
                    : dark
                    ? "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.hasSub && <ChevronRight className="h-3.5 w-3.5 opacity-70" />}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer Actions */}
      <div className={`border-t p-3 space-y-1.5 ${dark ? "border-[#1F212B]" : "border-slate-200"}`}>
        <Link
          href="/"
          target="_blank"
          className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
            dark ? "text-slate-300 hover:bg-white/[0.05] hover:text-white" : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          <span>View Website</span>
          <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      className={`flex h-screen overflow-hidden ${
        dark ? "bg-[#09090D] text-slate-100" : "bg-slate-100 text-slate-900"
      }`}
    >
      {/* Desktop Primary Sidebar */}
      <aside className="hidden lg:block w-56 shrink-0">{primarySidebar}</aside>

      {/* Desktop Secondary Sub-Sidebar */}
      {showHomeSub && (
        <aside
          className={`hidden md:flex w-52 shrink-0 flex-col border-r px-3 py-4 ${
            dark ? "bg-[#0F1016] border-[#1F212B]" : "bg-slate-50 border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between px-2 mb-4">
            <span className={`text-sm font-bold ${dark ? "text-white" : "text-slate-900"}`}>
              Home Page
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-400 hover:text-orange-300"
            >
              Open <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
          <nav className="space-y-1 overflow-y-auto">
            <Suspense fallback={null}>
              <HomeSubSidebarLinks dark={dark} pathname={pathname} />
            </Suspense>
          </nav>
        </aside>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-60 shrink-0 h-full">{primarySidebar}</div>
          <div className="flex-1 bg-black/60" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header
          className={`flex h-16 shrink-0 items-center justify-between border-b px-4 sm:px-6 ${
            dark ? "border-[#1F212B] bg-[#0B0B0F]" : "border-slate-200 bg-white"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className={`truncate text-sm sm:text-base font-extrabold tracking-tight ${dark ? "text-white" : "text-slate-900"}`}>
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark / Light Mode"
              title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition cursor-pointer ${
                dark
                  ? "border-[#262834] bg-[#13141B] text-amber-300 hover:border-orange-500/50"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                dark
                  ? "border-[#262834] bg-[#13141B] text-slate-300"
                  : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="hidden sm:inline">{user.email}</span>
              <span className="sm:hidden">{user.name}</span>
            </div>
          </div>
        </header>

        {/* Mobile horizontal sub-nav pill bar (matches aws next.js reference!) */}
        {showHomeSub && (
          <div className="md:hidden flex items-center gap-2 overflow-x-auto border-b border-[#1F212B] bg-[#0F1016] px-4 py-2.5 shrink-0">
            <Suspense fallback={null}>
              <HomeSubSidebarLinks dark={dark} pathname={pathname} mobile />
            </Suspense>
          </div>
        )}

        {/* Workspace Canvas */}
        <main className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 ${dark ? "bg-[#09090D]" : "bg-slate-100"}`}>
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
