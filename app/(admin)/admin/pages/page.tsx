"use client";
import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function PagesAdmin() {
  return (
    <ResourceManager
      resource="pages"
      title="Pages"
      subtitle="Create new dynamic pages and control publish status & SEO metadata. Edit sections in Page Builder."
      columns={[
        { key: "title", label: "Title" },
        { key: "slug", label: "Slug", render: (i) => <span className="font-mono text-xs">/{i.slug}</span> },
        { key: "status", label: "Status", render: (i) => <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-orange-600 uppercase">{i.status}</span> },
        { key: "isHomepage", label: "Homepage", render: (i) => (i.isHomepage ? "Yes" : "No") },
      ]}
      fields={[
        { name: "title", label: "Page Title", type: "text", required: true },
        { name: "slug", label: "URL Slug", type: "text", required: true, slugFrom: "title" },
        { name: "status", label: "Status", type: "select", defaultValue: "published", options: [{ label: "Published", value: "published" }, { label: "Draft", value: "draft" }] },
        { name: "isHomepage", label: "Set as Homepage", type: "checkbox", defaultValue: false },
        { name: "seo.title", label: "SEO Title", type: "text" },
        { name: "seo.description", label: "SEO Description", type: "textarea" },
      ]}
    />
  );
}
