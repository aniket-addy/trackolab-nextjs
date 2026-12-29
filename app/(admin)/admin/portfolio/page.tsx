"use client";
import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function PortfolioAdmin() {
  return (
    <ResourceManager
      resource="portfolio"
      title="Portfolio & Case Studies"
      subtitle="Showcase featured client projects and measurable case studies."
      columns={[
        { key: "title", label: "Project Title" },
        { key: "client", label: "Client" },
        { key: "industry", label: "Industry" },
        { key: "isCaseStudy", label: "Type", render: (i) => (i.isCaseStudy ? "Case Study" : "Portfolio") },
      ]}
      fields={[
        { name: "title", label: "Project Title", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true, slugFrom: "title" },
        { name: "client", label: "Client Name", type: "text" },
        { name: "category", label: "Category", type: "text" },
        { name: "industry", label: "Industry", type: "text" },
        { name: "summary", label: "Summary", type: "textarea" },
        { name: "image", label: "Image URL", type: "text" },
        { name: "technologies", label: "Technologies (comma-separated)", type: "tags" },
        { name: "results", label: "Results (JSON: [{label,value}])", type: "json" },
        { name: "isCaseStudy", label: "Mark as Case Study", type: "checkbox", defaultValue: false },
        { name: "status", label: "Status", type: "select", defaultValue: "published", options: [{ label: "Published", value: "published" }, { label: "Draft", value: "draft" }] },
      ]}
    />
  );
}
