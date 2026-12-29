import mongoose, { Schema, Model } from "mongoose";

// 12. Products (CRM, HRMS, etc.)
const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    tagline: { type: String, default: "" },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    category: { type: String, default: "Software Product" },
    icon: { type: String, default: "Layers" },
    heroImage: { type: String, default: "" },
    screenshots: [{ type: String }],
    videoUrl: { type: String, default: "" },
    features: [{ title: { type: String }, description: { type: String }, icon: { type: String } }],
    benefits: [{ type: String }],
    pricingPlans: [
      {
        name: { type: String },
        price: { type: String },
        period: { type: String, default: "/month" },
        description: { type: String },
        features: [{ type: String }],
        highlighted: { type: Boolean, default: false },
        ctaLabel: { type: String, default: "Book a Demo" },
        ctaHref: { type: String, default: "/contact?type=demo" },
      },
    ],
    faqs: [{ question: { type: String }, answer: { type: String } }],
    ctaLabel: { type: String, default: "Book a Free Demo" },
    ctaHref: { type: String, default: "/contact?type=demo" },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    order: { type: Number, default: 0 },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      ogImage: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

// 13. Services
const ServiceSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    category: {
      type: String,
      enum: ["Website & Software Development", "Digital Marketing & Advertising", "Automation & AI"],
      default: "Website & Software Development",
    },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    icon: { type: String, default: "Code2" },
    features: [{ type: String }],
    benefits: [{ type: String }],
    pricingNote: { type: String, default: "Custom quote based on scope" },
    ctaLabel: { type: String, default: "Get a Quote" },
    ctaHref: { type: String, default: "/contact?type=quote" },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    order: { type: Number, default: 0 },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      ogImage: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

// 14. Industries
const IndustrySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, default: "" },
    icon: { type: String, default: "Building2" },
    image: { type: String, default: "" },
    solutions: [{ type: String }],
    order: { type: Number, default: 0 },
    status: { type: String, enum: ["draft", "published"], default: "published" },
  },
  { timestamps: true }
);

// 15. Portfolio / Case Studies
const PortfolioSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    client: { type: String, default: "" },
    category: { type: String, default: "Web Development" },
    industry: { type: String, default: "" },
    summary: { type: String, default: "" },
    challenge: { type: String, default: "" },
    solution: { type: String, default: "" },
    results: [{ label: { type: String }, value: { type: String } }],
    image: { type: String, default: "" },
    gallery: [{ type: String }],
    technologies: [{ type: String }],
    liveUrl: { type: String, default: "" },
    isCaseStudy: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// 16. Testimonials
const TestimonialSchema = new Schema(
  {
    name: { type: String, required: true },
    role: { type: String, default: "" },
    company: { type: String, default: "" },
    avatar: { type: String, default: "" },
    quote: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// 17. FAQs
const FAQSchema = new Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String, default: "General" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Product: Model<any> =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);
export const Service: Model<any> =
  mongoose.models.Service || mongoose.model("Service", ServiceSchema);
export const Industry: Model<any> =
  mongoose.models.Industry || mongoose.model("Industry", IndustrySchema);
export const Portfolio: Model<any> =
  mongoose.models.Portfolio || mongoose.model("Portfolio", PortfolioSchema);
export const Testimonial: Model<any> =
  mongoose.models.Testimonial || mongoose.model("Testimonial", TestimonialSchema);
export const FAQ: Model<any> = mongoose.models.FAQ || mongoose.model("FAQ", FAQSchema);
