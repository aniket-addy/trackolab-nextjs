import { MetadataRoute } from "next";
import { connectDB, isMongoConfigured } from "@/server/db/connect";
import { BlogPost, Page, Product, Service } from "@/server/db/models";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://trackolab.com";
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/about",
    "/products",
    "/services",
    "/industries",
    "/portfolio",
    "/blog",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  if (!isMongoConfigured()) return staticRoutes;

  try {
    await connectDB();
    const [pages, products, services, blogs] = await Promise.all([
      Page.find({ status: "published", isHomepage: false }).select("slug updatedAt").lean(),
      Product.find({ status: "published" }).select("slug updatedAt").lean(),
      Service.find({ status: "published" }).select("slug updatedAt").lean(),
      BlogPost.find({ status: "published", "seo.includeInSitemap": { $ne: false } })
        .select("slug updatedAt")
        .lean(),
    ]);

    return [
      ...staticRoutes,
      ...pages.map((p: any) => ({
        url: `${baseUrl}/${p.slug}`,
        lastModified: p.updatedAt || new Date(),
      })),
      ...products.map((p: any) => ({
        url: `${baseUrl}/products/${p.slug}`,
        lastModified: p.updatedAt || new Date(),
      })),
      ...services.map((s: any) => ({
        url: `${baseUrl}/services/${s.slug}`,
        lastModified: s.updatedAt || new Date(),
      })),
      ...blogs.map((b: any) => ({
        url: `${baseUrl}/blog/${b.slug}`,
        lastModified: b.updatedAt || new Date(),
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
