"use client";
import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function ProductsAdmin() {
  return (
    <ResourceManager
      resource="products"
      title="Products (CRM & HRMS)"
      subtitle="Manage flagship software products, features, benefits, pricing plans, and SEO."
      columns={[
        { key: "name", label: "Product Name" },
        { key: "slug", label: "Slug", render: (i) => <span className="font-mono text-xs">/products/{i.slug}</span> },
        { key: "category", label: "Category" },
        { key: "status", label: "Status", render: (i) => <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 uppercase">{i.status}</span> },
      ]}
      fields={[
        { name: "name", label: "Product Name", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true, slugFrom: "name" },
        { name: "tagline", label: "Tagline", type: "text" },
        { name: "shortDescription", label: "Short Description", type: "textarea" },
        { name: "description", label: "Full Description", type: "textarea" },
        { name: "heroImage", label: "Hero Image URL", type: "text" },
        { name: "benefits", label: "Benefits (comma-separated)", type: "tags" },
        { name: "features", label: "Features (JSON: [{title,description}])", type: "json" },
        { name: "pricingPlans", label: "Pricing Plans (JSON)", type: "json" },
        { name: "status", label: "Status", type: "select", defaultValue: "published", options: [{ label: "Published", value: "published" }, { label: "Draft", value: "draft" }] },
        { name: "order", label: "Display Order", type: "number", defaultValue: 0 },
      ]}
    />
  );
}
