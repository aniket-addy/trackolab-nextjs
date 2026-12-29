"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Blocks,
  Navigation,
  Image as ImageIcon,
  Package,
  Wrench,
  Building2,
  Briefcase,
  BookOpen,
  Tags,
  Users,
  Inbox,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  Mail,
  FolderOpen,
  Quote,
  HelpCircle,
  Shield,
  BarChart3,
  Search,
  Settings,
  History,
  DatabaseBackup,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ChevronLeft,
} from "lucide-react";
import { api } from "@/client/api";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "CMS & Design",
    items: [
      { label: "Pages", href: "/admin/pages", icon: FileText },
      { label: "Page Builder", href: "/admin/page-builder", icon: Blocks },
      { label: "Header & Footer", href: "/admin/header-footer", icon: Navigation },
      { label: "Banners", href: "/admin/banners", icon: ImageIcon },
      { label: "Media Library", href: "/admin/media", icon: FolderOpen },
    ],
  },
  {
    label: "Catalog & Content",
    items: [
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Services", href: "/admin/services", icon: Wrench },
      { label: "Industries", href: "/admin/industries", icon: Building2 },
      { label: "Portfolio", href: "/admin/portfolio", icon: Briefcase },
      { label: "Blog", href: "/admin/blog", icon: BookOpen },
      { label: "Categories & Tags", href: "/admin/categories", icon: Tags },
      { label: "Testimonials", href: "/admin/testimonials", icon: Quote },
      { label: "FAQs", href: "/admin/faqs", icon: HelpCircle },
    ],
  },
  {
    label: "CRM & Forms",
    items: [
      { label: "Leads", href: "/admin/leads", icon: Users },
      { label: "Contact Submissions", href: "/admin/leads?source=Contact%20Form", icon: Inbox },
      { label: "Demo Requests", href: "/admin/leads?source=Book%20a%20Demo", icon: CalendarCheck },
      { label: "Forms", href: "/admin/forms", icon: ClipboardList },
    ],
  },
  {
    label: "System & Settings",
    items: [
      { label: "Payments", href: "/admin/payments", icon: CreditCard },
      { label: "Email Settings", href: "/admin/email", icon: Mail },
      { label: "SEO Settings", href: "/admin/seo", icon: Search },
      { label: "General Settings", href: "/admin/settings", icon: Settings },
      { label: "Users & Roles", href: "/admin/users", icon: Shield },
      { label: "Activity Logs", href: "/admin/logs", icon: History },
      { label: "Backup & Restore", href: "/admin/backups", icon: DatabaseBackup },
    ],
  },
];

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await api.post("/api/auth/logout");
    router.push("/admin/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-300">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
        <Link href="/admin" className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white font-bold">
            T
          </div>
          {!collapsed && (
            <span className="text-base font-extrabold text-white tracking-tight whitespace-nowrap">
              Trackolab <span className="text-orange-400 text-xs font-semibold">CMS</span>
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white"
          title="Collapse Sidebar"
        >
          <ChevronLeft className={`h-4 w-4 transition ${collapsed ? "rotate-180" : ""}`} />
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname === item.href.split("?")[0] && !item.href.includes("?");
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={item.label}
                    className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                      isActive
                        ? "bg-orange-500 text-white shadow-sm"
                        : "text-slate-400 hover:bg-slate-800/80 hover:text-white"
                    }`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-800 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-red-950/60 hover:text-red-300 hover:border-red-900"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block shrink-0 transition-all ${collapsed ? "w-16" : "w-64"}`}>
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 shrink-0 h-full">{sidebarContent}</div>
          <div className="flex-1 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block text-xs text-slate-500">
              Signed in as <span className="font-bold text-slate-900">{user.name}</span>{" "}
              <span className="ml-1 rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold uppercase text-orange-600">
                {user.role.replace("_", " ")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              View Live Site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
