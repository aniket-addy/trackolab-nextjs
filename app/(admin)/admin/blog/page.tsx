"use client";
import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function BlogAdmin() {
  return (
    <ResourceManager
      resource="blogs"
      title="Blog Posts"
      subtitle="Create, edit, publish, and configure SEO settings for blog articles."
      columns={[
        { key: "title", label: "Title" },
        { key: "slug", label: "Slug", render: (i) => <span className="font-mono text-xs">/blog/{i.slug}</span> },
        { key: "status", label: "Status", render: (i) => <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-orange-600 uppercase">{i.status}</span> },
        { key: "readingTime", label: "Read Time", render: (i) => `${i.readingTime || 5} min` },
      ]}
      fields={[
        { name: "title", label: "Article Title", type: "text", required: true },
        { name: "slug", label: "URL Slug", type: "text", required: true, slugFrom: "title" },
        { name: "excerpt", label: "Excerpt", type: "textarea" },
        { name: "content", label: "Article Content (HTML)", type: "textarea", required: true },
        { name: "featuredImage", label: "Featured Image URL", type: "text" },
        { name: "featuredImageAlt", label: "Image Alt Text", type: "text" },
        { name: "tags", label: "Tags (comma-separated)", type: "tags" },
        { name: "readingTime", label: "Reading Time (min)", type: "number", defaultValue: 5 },
        { name: "status", label: "Status", type: "select", defaultValue: "published", options: [{ label: "Draft", value: "draft" }, { label: "Published", value: "published" }, { label: "Scheduled", value: "scheduled" }] },
        { name: "isFeatured", label: "Featured Post", type: "checkbox", defaultValue: false },
        { name: "seo.title", label: "SEO Title", type: "text" },
        { name: "seo.description", label: "Meta Description", type: "textarea" },
        { name: "seo.focusKeyword", label: "Focus Keyword", type: "text" },
      ]}
    />
  );
}
