import { connectDB, isMongoConfigured } from "@/server/db/connect";
import {
  Banner,
  BlogCategory,
  BlogPost,
  FAQ,
  GlobalSettings,
  Industry,
  Integrations,
  NavigationMenu,
  Page,
  PageSection,
  Portfolio,
  Product,
  Service,
  Testimonial,
} from "@/server/db/models";

function serialize<T>(doc: T): any {
  return JSON.parse(JSON.stringify(doc));
}

// Lightweight in-memory TTL cache so page-to-page navigation is near-instant
// instead of making repeated remote MongoDB Atlas round-trips on every click.
const CACHE_TTL_MS = 30_000; // 30 seconds
const memCache = new Map<string, { data: any; expiresAt: number }>();

async function cachedQuery<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = memCache.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.data as T;
  }
  const data = await fetcher();
  memCache.set(key, { data, expiresAt: now + CACHE_TTL_MS });
  return data;
}

export function invalidatePublicCache(): void {
  memCache.clear();
}

export async function getSiteShellData() {
  return cachedQuery("site-shell", async () => {
  if (!isMongoConfigured()) {
    return {
      dbConnected: false,
      settings: null,
      headerMenu: null,
      footerMenus: [] as any[],
      integrations: null,
    };
  }
  try {
    await connectDB();
    const [settings, menus, integrations] = await Promise.all([
      GlobalSettings.findOne({ key: "default" }).lean(),
      NavigationMenu.find({}).lean(),
      Integrations.findOne({ key: "default" }).lean(),
    ]);
    return {
      dbConnected: true,
      settings: settings ? serialize(settings) : null,
      headerMenu: serialize(menus.find((m: any) => m.location === "header") || null),
      footerMenus: serialize(menus.filter((m: any) => m.location.startsWith("footer_"))),
      integrations: integrations ? serialize(integrations) : null,
    };
  } catch (err) {
    console.error("getSiteShellData error:", err);
    return {
      dbConnected: false,
      settings: null,
      headerMenu: null,
      footerMenus: [] as any[],
      integrations: null,
    };
  }
  });
}

export async function getHomepageData() {
  return cachedQuery("homepage", async () => {
  if (!isMongoConfigured()) {
    return {
      dbConnected: false,
      page: null,
      sections: [] as any[],
      banners: [] as any[],
      products: [] as any[],
      services: [] as any[],
      industries: [] as any[],
      portfolio: [] as any[],
      caseStudies: [] as any[],
      testimonials: [] as any[],
      faqs: [] as any[],
      blogs: [] as any[],
    };
  }
  try {
    await connectDB();
    const [
      homePage,
      banners,
      products,
      services,
      industries,
      portfolioAll,
      testimonials,
      faqs,
      blogs,
    ] = await Promise.all([
      Page.findOne({ $or: [{ isHomepage: true }, { slug: "home" }], status: "published" }).lean(),
      Banner.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
      Product.find({ status: "published" }).sort({ order: 1, createdAt: 1 }).lean(),
      Service.find({ status: "published" }).sort({ order: 1, createdAt: 1 }).lean(),
      Industry.find({ status: "published" }).sort({ order: 1, createdAt: 1 }).lean(),
      Portfolio.find({ status: "published" }).sort({ order: 1, createdAt: -1 }).lean(),
      Testimonial.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).lean(),
      FAQ.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
      BlogPost.find({ status: "published" })
        .populate("category", "name slug")
        .populate("author", "name role avatar")
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(3)
        .lean(),
    ]);

    const sections = homePage
      ? await PageSection.find({ pageId: (homePage as any)._id, enabled: true })
          .sort({ order: 1 })
          .lean()
      : [];

    return {
      dbConnected: true,
      page: homePage ? serialize(homePage) : null,
      sections: serialize(sections),
      banners: serialize(banners),
      products: serialize(products),
      services: serialize(services),
      industries: serialize(industries),
      portfolio: serialize(portfolioAll.filter((p: any) => !p.isCaseStudy).slice(0, 6)),
      caseStudies: serialize(portfolioAll.filter((p: any) => p.isCaseStudy).slice(0, 3)),
      testimonials: serialize(testimonials),
      faqs: serialize(faqs),
      blogs: serialize(blogs),
    };
  } catch (err) {
    console.error("getHomepageData error:", err);
    return {
      dbConnected: false,
      page: null,
      sections: [] as any[],
      banners: [] as any[],
      products: [] as any[],
      services: [] as any[],
      industries: [] as any[],
      portfolio: [] as any[],
      caseStudies: [] as any[],
      testimonials: [] as any[],
      faqs: [] as any[],
      blogs: [] as any[],
    };
  }
  });
}

export async function getPublishedPageBySlug(slug: string) {
  if (!isMongoConfigured()) return null;
  try {
    await connectDB();
    const page = await Page.findOne({ slug, status: "published" }).lean();
    if (!page) return null;
    const sections = await PageSection.find({ pageId: (page as any)._id, enabled: true })
      .sort({ order: 1 })
      .lean();
    return { page: serialize(page), sections: serialize(sections) };
  } catch {
    return null;
  }
}

export async function getProducts(slug?: string) {
  return cachedQuery(`products:${slug || "all"}`, async () => {
    if (!isMongoConfigured()) return slug ? null : [];
    try {
      await connectDB();
      if (slug) {
        const p = await Product.findOne({ slug, status: "published" }).lean();
        return p ? serialize(p) : null;
      }
      const items = await Product.find({ status: "published" }).sort({ order: 1 }).lean();
      return serialize(items);
    } catch {
      return slug ? null : [];
    }
  });
}

export async function getProductsPageData() {
  return cachedQuery("products-page", async () => {
    if (!isMongoConfigured()) {
      return { page: null, hero: null, benefits: [], faqs: [], products: [] as any[] };
    }
    try {
      await connectDB();
      const [page, products] = await Promise.all([
        Page.findOne({ slug: "products" }).lean(),
        Product.find({ status: "published" }).sort({ order: 1, createdAt: 1 }).lean(),
      ]);
      const sections = page
        ? await PageSection.find({ pageId: (page as any)._id }).sort({ order: 1 }).lean()
        : [];
      const hero = (sections as any[]).find((s) => s.type === "hero") || null;
      const why = (sections as any[]).find((s) => s.type === "why_choose") || null;
      const faq = (sections as any[]).find((s) => s.type === "faq") || null;
      return {
        page: page ? serialize(page) : null,
        hero: hero ? serialize(hero) : null,
        benefits: why ? serialize(why.cards || []) : [],
        faqs: faq ? serialize(faq.cards || []) : [],
        products: serialize(products),
      };
    } catch (err) {
      console.error("getProductsPageData error:", err);
      return { page: null, hero: null, benefits: [], faqs: [], products: [] as any[] };
    }
  });
}

export async function getServices(slug?: string) {
  return cachedQuery(`services:${slug || "all"}`, async () => {
    if (!isMongoConfigured()) return slug ? null : [];
    try {
      await connectDB();
      if (slug) {
        const s = await Service.findOne({ slug, status: "published" }).lean();
        return s ? serialize(s) : null;
      }
      const items = await Service.find({ status: "published" }).sort({ order: 1 }).lean();
      return serialize(items);
    } catch {
      return slug ? null : [];
    }
  });
}

export async function getIndustries() {
  if (!isMongoConfigured()) return [];
  try {
    await connectDB();
    const items = await Industry.find({ status: "published" }).sort({ order: 1 }).lean();
    return serialize(items);
  } catch {
    return [];
  }
}

export async function getPortfolioItems() {
  if (!isMongoConfigured()) return [];
  try {
    await connectDB();
    const items = await Portfolio.find({ status: "published" }).sort({ order: 1, createdAt: -1 }).lean();
    return serialize(items);
  } catch {
    return [];
  }
}

export async function getBlogListing(categorySlug?: string, search?: string) {
  if (!isMongoConfigured()) return { posts: [], categories: [] };
  try {
    await connectDB();
    const categories = await BlogCategory.find({}).sort({ name: 1 }).lean();
    const filter: Record<string, any> = { status: "published" };
    if (categorySlug) {
      const cat = categories.find((c: any) => c.slug === categorySlug);
      if (cat) filter.category = (cat as any)._id;
    }
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { excerpt: { $regex: escaped, $options: "i" } },
      ];
    }
    const posts = await BlogPost.find(filter)
      .populate("category", "name slug")
      .populate("author", "name role avatar bio")
      .sort({ isFeatured: -1, publishedAt: -1, createdAt: -1 })
      .lean();
    return { posts: serialize(posts), categories: serialize(categories) };
  } catch {
    return { posts: [], categories: [] };
  }
}

export async function getBlogPostBySlug(slug: string) {
  if (!isMongoConfigured()) return null;
  try {
    await connectDB();
    const post = await BlogPost.findOne({ slug, status: "published" })
      .populate("category", "name slug")
      .populate("author", "name role avatar bio socialUrl")
      .lean();
    if (!post) return null;
    const related = await BlogPost.find({
      _id: { $ne: (post as any)._id },
      status: "published",
      ...(post && (post as any).category ? { category: (post as any).category._id } : {}),
    })
      .populate("category", "name slug")
      .sort({ publishedAt: -1 })
      .limit(3)
      .lean();
    return { post: serialize(post), related: serialize(related) };
  } catch {
    return null;
  }
}
