import mongoose, { Schema, Model } from "mongoose";

// 1. Roles
const RoleSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: ["super_admin", "admin", "editor", "sales_manager", "viewer"],
    },
    label: { type: String, required: true },
    description: { type: String, default: "" },
    permissions: [{ type: String }],
  },
  { timestamps: true }
);

// 2. AdminUsers
const AdminUserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["super_admin", "admin", "editor", "sales_manager", "viewer"],
      default: "viewer",
    },
    customPermissions: [{ type: String }],
    avatar: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    passwordResetToken: { type: String, default: "" },
    passwordResetExpires: { type: Date },
  },
  { timestamps: true }
);

// 3. NavigationMenus
const NavigationMenuSchema = new Schema(
  {
    location: { type: String, enum: ["header", "footer_company", "footer_services", "footer_products", "footer_legal"], required: true, unique: true },
    title: { type: String, default: "" },
    items: [
      {
        label: { type: String, required: true },
        href: { type: String, required: true },
        order: { type: Number, default: 0 },
        openInNewTab: { type: Boolean, default: false },
        children: [
          {
            label: { type: String, required: true },
            href: { type: String, required: true },
            description: { type: String, default: "" },
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

// 4. GlobalSettings (publicly readable non-sensitive config)
const GlobalSettingsSchema = new Schema(
  {
    key: { type: String, default: "default", unique: true },
    general: {
      companyName: { type: String, default: "Trackolab" },
      tagline: { type: String, default: "Technology & Digital Growth Partner" },
      logo: { type: String, default: "" },
      favicon: { type: String, default: "" },
      description: {
        type: String,
        default:
          "Trackolab helps startups, SMBs, and enterprises manage operations with CRM & HRMS products, build modern software, and scale through performance marketing.",
      },
      phone: { type: String, default: "+91 98765 43210" },
      email: { type: String, default: "hello@trackolab.com" },
      address: { type: String, default: "Bengaluru, Karnataka, India" },
      socialLinks: {
        linkedin: { type: String, default: "" },
        twitter: { type: String, default: "" },
        instagram: { type: String, default: "" },
        facebook: { type: String, default: "" },
        youtube: { type: String, default: "" },
      },
    },
    theme: {
      primaryColor: { type: String, default: "#F97316" },
      secondaryColor: { type: String, default: "#0F172A" },
      accentColor: { type: String, default: "#EA580C" },
      backgroundColor: { type: String, default: "#FFFFFF" },
      headingFont: { type: String, default: "Plus Jakarta Sans" },
      bodyFont: { type: String, default: "Inter" },
      buttonStyle: { type: String, enum: ["rounded", "pill", "sharp"], default: "rounded" },
      borderRadius: { type: String, default: "0.75rem" },
    },
    header: {
      sticky: { type: Boolean, default: true },
      backgroundColor: { type: String, default: "#FFFFFF" },
      primaryCtaLabel: { type: String, default: "Get a Quote" },
      primaryCtaHref: { type: String, default: "/contact?type=quote" },
      secondaryCtaLabel: { type: String, default: "Book a Demo" },
      secondaryCtaHref: { type: String, default: "/contact?type=demo" },
    },
    footer: {
      description: {
        type: String,
        default:
          "Building scalable software products, high-converting websites, and measurable growth campaigns for ambitious businesses.",
      },
      copyrightText: { type: String, default: "© 2026 Trackolab. All rights reserved." },
      showNewsletter: { type: Boolean, default: true },
    },
    seo: {
      defaultTitle: { type: String, default: "Trackolab | Software Products, Web Development & Digital Growth" },
      defaultDescription: {
        type: String,
        default:
          "Trackolab delivers CRM & HRMS software, custom web & software development, SEO, Google Ads, and Meta Ads to accelerate your business growth.",
      },
      defaultOgImage: { type: String, default: "" },
      robotsTxt: { type: String, default: "User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/" },
      enableSitemap: { type: Boolean, default: true },
      searchConsoleVerification: { type: String, default: "" },
      organizationSchema: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

// 5. Integrations (analytics & marketing tags)
const IntegrationsSchema = new Schema(
  {
    key: { type: String, default: "default", unique: true },
    ga4MeasurementId: { type: String, default: "" },
    gtmContainerId: { type: String, default: "" },
    metaPixelId: { type: String, default: "" },
    googleAdsId: { type: String, default: "" },
    googleAdsConversionLabel: { type: String, default: "" },
    searchConsoleCode: { type: String, default: "" },
    cookieConsentEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// 6. ActivityLogs
const ActivityLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "AdminUser" },
    userEmail: { type: String, default: "system" },
    action: { type: String, required: true, index: true },
    module: { type: String, required: true, index: true },
    targetId: { type: String, default: "" },
    details: { type: String, default: "" },
    ipAddress: { type: String, default: "" },
    category: {
      type: String,
      enum: ["auth", "content", "lead", "payment", "settings", "backup", "system"],
      default: "content",
    },
  },
  { timestamps: true }
);

// 7. Backups
const BackupSchema = new Schema(
  {
    filename: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
    collections: [{ type: String }],
    recordCount: { type: Number, default: 0 },
    sizeBytes: { type: Number, default: 0 },
    status: { type: String, enum: ["verified", "failed"], default: "verified" },
    data: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const Role: Model<any> = mongoose.models.Role || mongoose.model("Role", RoleSchema);
export const AdminUser: Model<any> =
  mongoose.models.AdminUser || mongoose.model("AdminUser", AdminUserSchema);
export const NavigationMenu: Model<any> =
  mongoose.models.NavigationMenu || mongoose.model("NavigationMenu", NavigationMenuSchema);
export const GlobalSettings: Model<any> =
  mongoose.models.GlobalSettings || mongoose.model("GlobalSettings", GlobalSettingsSchema);
export const Integrations: Model<any> =
  mongoose.models.Integrations || mongoose.model("Integrations", IntegrationsSchema);
export const ActivityLog: Model<any> =
  mongoose.models.ActivityLog || mongoose.model("ActivityLog", ActivityLogSchema);
export const Backup: Model<any> =
  mongoose.models.Backup || mongoose.model("Backup", BackupSchema);
