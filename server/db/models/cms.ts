import mongoose, { Schema, Model } from "mongoose";

// 8. Pages
const PageSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    isHomepage: { type: Boolean, default: false },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      ogImage: { type: String, default: "" },
      noIndex: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

// 9. PageSections
const PageSectionSchema = new Schema(
  {
    pageId: { type: Schema.Types.ObjectId, ref: "Page", required: true, index: true },
    type: {
      type: String,
      required: true,
      enum: [
        "hero",
        "intro",
        "products",
        "services",
        "why_choose",
        "industries",
        "portfolio",
        "process",
        "tech_stack",
        "testimonials",
        "case_studies",
        "stats",
        "faq",
        "blog",
        "cta",
        "custom_rich_text",
        "contact_form",
      ],
    },
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    description: { type: String, default: "" },
    layout: { type: String, default: "grid" },
    backgroundColor: { type: String, default: "#FFFFFF" },
    textColor: { type: String, default: "#0F172A" },
    image: { type: String, default: "" },
    order: { type: Number, default: 0, index: true },
    enabled: { type: Boolean, default: true },
    showOnDesktop: { type: Boolean, default: true },
    showOnMobile: { type: Boolean, default: true },
    cards: [
      {
        title: { type: String, default: "" },
        subtitle: { type: String, default: "" },
        description: { type: String, default: "" },
        icon: { type: String, default: "" },
        image: { type: String, default: "" },
        metric: { type: String, default: "" },
        href: { type: String, default: "" },
        badge: { type: String, default: "" },
      },
    ],
    buttons: [
      {
        label: { type: String, default: "" },
        href: { type: String, default: "" },
        variant: { type: String, enum: ["primary", "secondary", "outline"], default: "primary" },
        enabled: { type: Boolean, default: true },
      },
    ],
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

// 10. Banners
const BannerSchema = new Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    description: { type: String, default: "" },
    desktopImage: { type: String, default: "" },
    mobileImage: { type: String, default: "" },
    backgroundImage: { type: String, default: "" },
    backgroundColor: { type: String, default: "#FFFFFF" },
    gradientFrom: { type: String, default: "#FFF7ED" },
    gradientTo: { type: String, default: "#FFFFFF" },
    textColor: { type: String, default: "#0F172A" },
    headingSize: { type: String, enum: ["md", "lg", "xl", "2xl"], default: "xl" },
    alignment: { type: String, enum: ["left", "center", "right"], default: "left" },
    height: { type: String, enum: ["compact", "medium", "tall", "full"], default: "tall" },
    overlayColor: { type: String, default: "#0F172A" },
    overlayOpacity: { type: Number, default: 0, min: 0, max: 100 },
    buttons: [
      {
        label: { type: String, required: true },
        href: { type: String, required: true },
        bgColor: { type: String, default: "#F97316" },
        textColor: { type: String, default: "#FFFFFF" },
        variant: { type: String, enum: ["primary", "secondary", "outline"], default: "primary" },
        enabled: { type: Boolean, default: true },
      },
    ],
    deckCards: [
      {
        key: { type: String, default: "" },
        tag: { type: String, default: "" },
        title: { type: String, default: "" },
        description: { type: String, default: "" },
        metric: { type: String, default: "" },
        metricLabel: { type: String, default: "" },
        image: { type: String, default: "" },
        buttonText: { type: String, default: "" },
        buttonHref: { type: String, default: "" },
      },
    ],
    order: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// 11. Media
const MediaSchema = new Schema(
  {
    name: { type: String, required: true },
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    provider: { type: String, enum: ["cloudinary", "local", "external"], default: "external" },
    mimeType: { type: String, default: "image/jpeg" },
    sizeBytes: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    folder: { type: String, default: "general", index: true },
    altText: { type: String, default: "" },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
  },
  { timestamps: true }
);

export const Page: Model<any> = mongoose.models.Page || mongoose.model("Page", PageSchema);
export const PageSection: Model<any> =
  mongoose.models.PageSection || mongoose.model("PageSection", PageSectionSchema);
export const Banner: Model<any> = mongoose.models.Banner || mongoose.model("Banner", BannerSchema);
export const Media: Model<any> = mongoose.models.Media || mongoose.model("Media", MediaSchema);
