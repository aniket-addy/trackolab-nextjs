import React from "react";
import { getSiteShellData } from "@/server/queries/publicData";
import { SiteHeader } from "@/components/frontend/SiteHeader";
import { SiteFooter } from "@/components/frontend/SiteFooter";
import { AnalyticsScripts } from "@/components/frontend/AnalyticsScripts";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings, headerMenu, footerMenus, integrations } = await getSiteShellData();

  return (
    <div className="flex min-h-screen flex-col">
      <AnalyticsScripts integrations={integrations} />
      <SiteHeader settings={settings} menuItems={headerMenu?.items || null} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} footerMenus={footerMenus} />
    </div>
  );
}
