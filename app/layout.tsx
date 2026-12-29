import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getSiteShellData } from "@/server/queries/publicData";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteShellData();
  const title =
    settings?.seo?.defaultTitle ||
    "Trackolab | Software Products, Web Development & Digital Growth";
  const description =
    settings?.seo?.defaultDescription ||
    "Trackolab helps businesses manage operations with CRM & HRMS software, build scalable digital products, and grow revenue through SEO, Google Ads, and Meta Ads.";

  return {
    title: {
      default: title,
      template: `%s | ${settings?.general?.companyName || "Trackolab"}`,
    },
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: settings?.general?.companyName || "Trackolab",
    },
    verification: settings?.seo?.searchConsoleVerification
      ? { google: settings.seo.searchConsoleVerification }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings } = await getSiteShellData();
  const primary = settings?.theme?.primaryColor || "#F97316";
  const secondary = settings?.theme?.secondaryColor || "#0F172A";
  const accent = settings?.theme?.accentColor || "#EA580C";
  const bg = settings?.theme?.backgroundColor || "#FFFFFF";

  return (
    <html
      lang="en"
      className={`${inter.variable} ${jakarta.variable}`}
      style={
        {
          "--primary-color": primary,
          "--secondary-color": secondary,
          "--accent-color": accent,
          "--bg-color": bg,
        } as React.CSSProperties
      }
    >
      <body className="min-h-screen bg-white text-slate-900 antialiased">{children}</body>
    </html>
  );
}
