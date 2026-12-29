"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  { label: "Header & Footer", href: "/admin/header-footer", icon: Navigation },
  { label: "Users & Roles", href: "/admin/users", icon: Shield },
  { label: "Activity Logs", href: "/admin/logs", icon: History },
  { label: "Backups", href: "/admin/backups", icon: DatabaseBackup },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

const HOME_SUB_NAV = [
  { label: "Sections Control", href: "/admin/page-builder", icon: Blocks },
  { label: "Hero Banner", href: "/admin/banners", icon: ImageIcon },
  { label: "All Pages", href: "/admin/pages", icon: FileText },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Services", href: "/admin/services", icon: Wrench },
  { label: "Industries", href: "/admin/industries", icon: Building2 },
  { label: "Portfolio", href: "/admin/portfolio", icon: Briefcase },
  { label: "Categories", href: "/admin/categories", icon: Tags },
  { label: "Testimonials", href: "/admin/testimonials", icon: Quote },
  { label: "FAQs", href: "/admin/faqs", icon: HelpCircle },
];

const PAGE_TITLES: Record<string, string> = {
  "/admin": "Dashboard — Overview",
  "/admin/page-builder": "Home — Sections Control",
  "/admin/banners": "Home — Hero Banner",
  "/admin/pages": "Home — All Pages",
  "/admin/products": "Products — CRM & HRMS",
  "/admin/services": "Services — Management",
  "/admin/industries": "Industries — Verticals",
  "/admin/portfolio": "Portfolio & Case Studies",
  "/admin/blog": "Blog — Articles CMS",
  "/admin/categories": "Blog — Categories & Tags",
  "/admin/testimonials": "Testimonials",
  "/admin/faqs": "FAQs Management",
  "/admin/leads": "Leads CRM",
  "/admin/forms": "Form Builder",
  "/admin/payments": "Payments & Gateways",
  "/admin/email": "Email & SMTP Settings",
  "/admin/media": "Media Library",
  "/admin/seo": "SEO & Tracking",
  "/admin/header-footer": "Header & Footer Menus",
  "/admin/users": "Users & Roles (RBAC)",
  "/admin/logs": "Activity & Audit Logs",
  "/admin/backups": "Backup & Restore",
  "/admin/settings": "General & Theme Settings",
  "/admin/analytics": "Analytics Overview",
};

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

  const showHomeSub = [
    "/admin/page-builder",
    "/admin/banners",
    "/admin/pages",
    "/admin/industries",
    "/admin/portfolio",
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
    <div className="flex h-full flex-col bg-[#0B0B0F] border-r border-[#1F212B] text-slate-300">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-[#1F212B]">
        <Link href="/admin" className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white font-black text-sm shadow-sm">
            T
          </div>
          <div className="leading-tight">
            <div className="text-sm font-extrabold tracking-wide text-white">TRACKOLAB</div>
            <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-orange-400">
              Admin CMS
            </div>
          </div>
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
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
                  isActive
                    ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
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
      <div className="border-t border-[#1F212B] p-3 space-y-1.5">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/[0.05] hover:text-white transition"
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
    <div className="flex h-screen overflow-hidden bg-[#09090D] text-slate-100">
      {/* Desktop Primary Sidebar */}
      <aside className="hidden lg:block w-56 shrink-0">{primarySidebar}</aside>

      {/* Secondary Sub-Sidebar (Shown on Home / CMS routes like the reference UI) */}
      {showHomeSub && (
        <aside className="hidden md:flex w-52 shrink-0 flex-col bg-[#0F1016] border-r border-[#1F212B] px-3 py-4">
          <div className="flex items-center justify-between px-2 mb-4">
            <span className="text-sm font-bold text-white">Home Page</span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-400 hover:text-orange-300"
            >
              Open <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
          <nav className="space-y-1 overflow-y-auto">
            {HOME_SUB_NAV.map((sub) => {
              const active = pathname === sub.href;
              return (
                <Link
                  key={sub.href}
                  href={sub.href}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition border ${
                    active
                      ? "border-orange-500/60 bg-orange-500/10 text-orange-400"
                      : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <sub.icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{sub.label}</span>
                </Link>
              );
            })}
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

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#1F212B] bg-[#0B0B0F] px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-sm sm:text-base font-extrabold text-white tracking-tight">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#262834] bg-[#13141B] px-3.5 py-1.5 text-xs font-medium text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="hidden sm:inline">{user.email}</span>
              <span className="sm:hidden">{user.name}</span>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Canvas */}
        <main className="flex-1 overflow-y-auto bg-[#09090D] p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
