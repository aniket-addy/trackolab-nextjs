"use client";
import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function CategoriesAdmin() {
  return (
    <ResourceManager
      resource="blog-categories"
      title="Categories & Tags"
      subtitle="Organize blog content with structured categories."
      columns={[
        { key: "name", label: "Category Name" },
        { key: "slug", label: "Slug" },
        { key: "description", label: "Description" },
      ]}
      fields={[
        { name: "name", label: "Name", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true, slugFrom: "name" },
        { name: "description", label: "Description", type: "textarea" },
      ]}
    />
  );
}
