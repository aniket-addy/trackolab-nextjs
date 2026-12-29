import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const leadCreateSchema = z.object({
  name: z.string().min(2, "Name is required").max(120),
  email: z.string().email("Valid email is required").max(160),
  phone: z.string().max(30).optional().default(""),
  company: z.string().max(120).optional().default(""),
  serviceInterest: z.string().max(120).optional().default(""),
  productInterest: z.string().max(120).optional().default(""),
  budget: z.string().max(80).optional().default(""),
  message: z.string().max(3000).optional().default(""),
  source: z
    .enum([
      "Contact Form",
      "Get a Quote",
      "Book a Demo",
      "CRM Enquiry",
      "HRMS Enquiry",
      "Website Development Enquiry",
      "Google Ads Campaign",
      "Meta Ads Campaign",
      "Newsletter",
      "Other",
    ])
    .optional()
    .default("Contact Form"),
  preferredDate: z.string().max(60).optional().default(""),
  preferredTime: z.string().max(60).optional().default(""),
  utmSource: z.string().max(120).optional().default(""),
  utmMedium: z.string().max(120).optional().default(""),
  utmCampaign: z.string().max(120).optional().default(""),
  landingPage: z.string().max(300).optional().default(""),
});

export const leadUpdateSchema = z.object({
  status: z
    .enum(["New", "Contacted", "Qualified", "Proposal Sent", "Converted", "Lost"])
    .optional(),
  assignedTo: z.string().optional().nullable(),
  notes: z.string().max(4000).optional(),
  followUpDate: z.string().optional().nullable(),
  priority: z.enum(["Low", "Medium", "High"]).optional(),
  name: z.string().min(2).max(120).optional(),
  phone: z.string().max(30).optional(),
  company: z.string().max(120).optional(),
  comment: z.string().max(2000).optional(),
  activityType: z.enum(["note", "call", "email", "status_change", "follow_up"]).optional(),
});

export const blogPostSchema = z.object({
  title: z.string().min(3).max(200),
  slug: z.string().min(2).max(200),
  excerpt: z.string().max(500).optional().default(""),
  content: z.string().min(10),
  featuredImage: z.string().optional().default(""),
  featuredImageAlt: z.string().optional().default(""),
  gallery: z.array(z.string()).optional().default([]),
  category: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
  author: z.string().optional().nullable(),
  status: z.enum(["draft", "published", "scheduled"]).optional().default("draft"),
  publishedAt: z.string().optional().nullable(),
  isFeatured: z.boolean().optional().default(false),
  readingTime: z.number().min(1).max(120).optional().default(5),
  seo: z
    .object({
      title: z.string().max(160).optional().default(""),
      description: z.string().max(320).optional().default(""),
      focusKeyword: z.string().max(100).optional().default(""),
      canonicalUrl: z.string().max(300).optional().default(""),
      ogImage: z.string().max(300).optional().default(""),
      noIndex: z.boolean().optional().default(false),
      includeInSitemap: z.boolean().optional().default(true),
    })
    .optional(),
});

export const pageSchema = z.object({
  title: z.string().min(2).max(160),
  slug: z.string().min(1).max(160),
  status: z.enum(["draft", "published"]).optional().default("draft"),
  isHomepage: z.boolean().optional().default(false),
  seo: z
    .object({
      title: z.string().max(160).optional().default(""),
      description: z.string().max(320).optional().default(""),
      ogImage: z.string().max(300).optional().default(""),
      noIndex: z.boolean().optional().default(false),
    })
    .optional(),
});

export const bannerSchema = z.object({
  title: z.string().min(1).max(200),
  subtitle: z.string().max(240).optional().default(""),
  description: z.string().max(1000).optional().default(""),
  desktopImage: z.string().optional().default(""),
  mobileImage: z.string().optional().default(""),
  backgroundImage: z.string().optional().default(""),
  backgroundColor: z.string().optional().default("#FFFFFF"),
  gradientFrom: z.string().optional().default("#FFF7ED"),
  gradientTo: z.string().optional().default("#FFFFFF"),
  textColor: z.string().optional().default("#0F172A"),
  headingSize: z.enum(["md", "lg", "xl", "2xl"]).optional().default("xl"),
  alignment: z.enum(["left", "center", "right"]).optional().default("left"),
  height: z.enum(["compact", "medium", "tall", "full"]).optional().default("tall"),
  overlayColor: z.string().optional().default("#0F172A"),
  overlayOpacity: z.number().min(0).max(100).optional().default(0),
  buttons: z
    .array(
      z.object({
        label: z.string().min(1),
        href: z.string().min(1),
        bgColor: z.string().optional().default("#F97316"),
        textColor: z.string().optional().default("#FFFFFF"),
        variant: z.enum(["primary", "secondary", "outline"]).optional().default("primary"),
        enabled: z.boolean().optional().default(true),
      })
    )
    .optional()
    .default([]),
  order: z.number().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
