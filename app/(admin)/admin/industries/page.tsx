"use client";
import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function IndustriesAdmin() {
  return (
    <ResourceManager
      resource="industries"
      title="Industries"
      subtitle="Manage target industries displayed across the website."
      columns={[
        { key: "name", label: "Industry" },
        { key: "slug", label: "Slug" },
        { key: "status", label: "Status" },
      ]}
      fields={[
        { name: "name", label: "Industry Name", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true, slugFrom: "name" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "solutions", label: "Solutions (comma-separated)", type: "tags" },
        { name: "status", label: "Status", type: "select", defaultValue: "published", options: [{ label: "Published", value: "published" }, { label: "Draft", value: "draft" }] },
        { name: "order", label: "Display Order", type: "number", defaultValue: 0 },
      ]}
    />
  );
}
