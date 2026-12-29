"use client";
import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function TestimonialsAdmin() {
  return (
    <ResourceManager
      resource="testimonials"
      title="Testimonials"
      subtitle="Manage client quotes and reviews displayed on the homepage."
      columns={[
        { key: "name", label: "Client Name" },
        { key: "company", label: "Company" },
        { key: "rating", label: "Rating" },
        { key: "isActive", label: "Active", render: (i) => (i.isActive ? "Yes" : "No") },
      ]}
      fields={[
        { name: "name", label: "Client Name", type: "text", required: true },
        { name: "role", label: "Role / Title", type: "text" },
        { name: "company", label: "Company", type: "text" },
        { name: "quote", label: "Quote", type: "textarea", required: true },
        { name: "rating", label: "Rating (1-5)", type: "number", defaultValue: 5 },
        { name: "order", label: "Display Order", type: "number", defaultValue: 0 },
        { name: "isActive", label: "Active", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}
