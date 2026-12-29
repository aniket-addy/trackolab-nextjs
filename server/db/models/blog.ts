import mongoose, { Schema, Model } from "mongoose";

// 18. BlogCategories
const BlogCategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

// 19. BlogTags
const BlogTagSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
  },
  { timestamps: true }
);

// 20. Authors
const AuthorSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, default: "Content Strategist" },
    bio: { type: String, default: "" },
    avatar: { type: String, default: "" },
    email: { type: String, default: "" },
    socialUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

// 21. BlogPosts
const BlogPostSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    excerpt: { type: String, default: "" },
    content: { type: String, required: true },
    featuredImage: { type: String, default: "" },
    featuredImageAlt: { type: String, default: "" },
    gallery: [{ type: String }],
    category: { type: Schema.Types.ObjectId, ref: "BlogCategory" },
    tags: [{ type: String }],
    author: { type: Schema.Types.ObjectId, ref: "Author" },
    status: { type: String, enum: ["draft", "published", "scheduled"], default: "draft", index: true },
    publishedAt: { type: Date },
    isFeatured: { type: Boolean, default: false },
    readingTime: { type: Number, default: 5 },
    views: { type: Number, default: 0 },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      focusKeyword: { type: String, default: "" },
      canonicalUrl: { type: String, default: "" },
      ogImage: { type: String, default: "" },
      noIndex: { type: Boolean, default: false },
      includeInSitemap: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

BlogPostSchema.index({ title: "text", excerpt: "text", content: "text" });

export const BlogCategory: Model<any> =
  mongoose.models.BlogCategory || mongoose.model("BlogCategory", BlogCategorySchema);
export const BlogTag: Model<any> =
  mongoose.models.BlogTag || mongoose.model("BlogTag", BlogTagSchema);
export const Author: Model<any> =
  mongoose.models.Author || mongoose.model("Author", AuthorSchema);
export const BlogPost: Model<any> =
  mongoose.models.BlogPost || mongoose.model("BlogPost", BlogPostSchema);
