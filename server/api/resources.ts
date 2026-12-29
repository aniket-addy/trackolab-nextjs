import { Model } from "mongoose";
import {
  ActivityLog,
  Author,
  Banner,
  BlogCategory,
  BlogPost,
  BlogTag,
  FAQ,
  Form,
  FormSubmission,
  Industry,
  Media,
  NavigationMenu,
  Page,
  PageSection,
  Portfolio,
  Product,
  Role,
  Service,
  Testimonial,
  Transaction,
} from "@/server/db/models";
import { Permission } from "@/server/auth/permissions";

export interface ResourceConfig {
  model: Model<any>;
  read: Permission;
  write: Permission;
  searchFields?: string[];
  defaultSort?: Record<string, 1 | -1>;
  populate?: string[];
}

export const RESOURCE_MAP: Record<string, ResourceConfig> = {
  banners: { model: Banner, read: "cms:read", write: "cms:write", searchFields: ["title", "subtitle"], defaultSort: { order: 1, createdAt: -1 } },
  pages: { model: Page, read: "pages:read", write: "pages:write", searchFields: ["title", "slug"], defaultSort: { createdAt: -1 } },
  sections: { model: PageSection, read: "pages:read", write: "pages:write", searchFields: ["title", "type"], defaultSort: { order: 1 } },
  menus: { model: NavigationMenu, read: "cms:read", write: "cms:write", searchFields: ["location", "title"], defaultSort: { location: 1 } },
  products: { model: Product, read: "products:read", write: "products:write", searchFields: ["name", "slug", "tagline"], defaultSort: { order: 1, createdAt: -1 } },
  services: { model: Service, read: "services:read", write: "services:write", searchFields: ["name", "slug", "category"], defaultSort: { order: 1, createdAt: -1 } },
  industries: { model: Industry, read: "cms:read", write: "cms:write", searchFields: ["name", "slug"], defaultSort: { order: 1 } },
  portfolio: { model: Portfolio, read: "cms:read", write: "cms:write", searchFields: ["title", "client", "category"], defaultSort: { order: 1, createdAt: -1 } },
  testimonials: { model: Testimonial, read: "cms:read", write: "cms:write", searchFields: ["name", "company", "quote"], defaultSort: { order: 1, createdAt: -1 } },
  faqs: { model: FAQ, read: "cms:read", write: "cms:write", searchFields: ["question", "answer", "category"], defaultSort: { order: 1 } },
  blogs: { model: BlogPost, read: "blog:read", write: "blog:write", searchFields: ["title", "slug", "excerpt"], defaultSort: { createdAt: -1 }, populate: ["category", "author"] },
  "blog-categories": { model: BlogCategory, read: "blog:read", write: "blog:write", searchFields: ["name", "slug"], defaultSort: { name: 1 } },
  "blog-tags": { model: BlogTag, read: "blog:read", write: "blog:write", searchFields: ["name", "slug"], defaultSort: { name: 1 } },
  authors: { model: Author, read: "blog:read", write: "blog:write", searchFields: ["name", "email"], defaultSort: { name: 1 } },
  forms: { model: Form, read: "forms:read", write: "forms:write", searchFields: ["name", "slug"], defaultSort: { createdAt: -1 } },
  "form-submissions": { model: FormSubmission, read: "forms:read", write: "forms:write", searchFields: ["formSlug"], defaultSort: { createdAt: -1 } },
  media: { model: Media, read: "media:read", write: "media:write", searchFields: ["name", "folder", "altText"], defaultSort: { createdAt: -1 } },
  transactions: { model: Transaction, read: "payments:read", write: "payments:write", searchFields: ["transactionId", "customerEmail", "customerName"], defaultSort: { createdAt: -1 } },
  logs: { model: ActivityLog, read: "logs:read", write: "users:write", searchFields: ["action", "module", "userEmail", "details"], defaultSort: { createdAt: -1 } },
  roles: { model: Role, read: "users:read", write: "users:write", searchFields: ["name", "label"], defaultSort: { name: 1 } },
};
