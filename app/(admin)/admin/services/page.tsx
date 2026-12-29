"use client";
import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function ServicesAdmin() {
  return (
    <ResourceManager
      resource="services"
      title="Services"
      subtitle="Manage development, automation, SEO, Google Ads, and Meta Ads services."
      columns={[
        { key: "name", label: "Service Name" },
        { key: "category", label: "Category" },
        { key: "slug", label: "Slug", render: (i) => <span className="font-mono text-xs">/services/{i.slug}</span> },
        { key: "status", label: "Status", render: (i) => <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 uppercase">{i.status}</span> },
      ]}
      fields={[
        { name: "name", label: "Service Name", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true, slugFrom: "name" },
        {
          name: "category",
          label: "Category",
          type: "select",
          defaultValue: "Website & Software Development",
          options: [
            { label: "Website & Software Development", value: "Website & Software Development" },
            { label: "Digital Marketing & Advertising", value: "Digital Marketing & Advertising" },
            { label: "Automation & AI", value: "Automation & AI" },
          ],
        },
        { name: "shortDescription", label: "Short Description", type: "textarea" },
        { name: "description", label: "Full Description", type: "textarea" },
        { name: "features", label: "Features (comma-separated)", type: "tags" },
        { name: "benefits", label: "Benefits (comma-separated)", type: "tags" },
        { name: "pricingNote", label: "Pricing / Quote Note", type: "text" },
        { name: "status", label: "Status", type: "select", defaultValue: "published", options: [{ label: "Published", value: "published" }, { label: "Draft", value: "draft" }] },
        { name: "order", label: "Display Order", type: "number", defaultValue: 0 },
      ]}
    />
  );
}
