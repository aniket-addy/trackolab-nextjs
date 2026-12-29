"use client";
import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function FormsAdmin() {
  return (
    <ResourceManager
      resource="forms"
      title="Form Builder"
      subtitle="Create reusable dynamic forms with custom fields, required rules, and success messages."
      columns={[
        { key: "name", label: "Form Name" },
        { key: "slug", label: "Slug", render: (i) => <span className="font-mono text-xs">{i.slug}</span> },
        { key: "isActive", label: "Active", render: (i) => (i.isActive ? "Yes" : "No") },
      ]}
      fields={[
        { name: "name", label: "Form Name", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true, slugFrom: "name" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "fields", label: "Fields (JSON Array)", type: "json", required: true },
        { name: "successMessage", label: "Success Message", type: "text", defaultValue: "Thank you! Our team will contact you shortly." },
        { name: "notifyEmail", label: "Notification Email", type: "text" },
        { name: "isActive", label: "Active", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}
