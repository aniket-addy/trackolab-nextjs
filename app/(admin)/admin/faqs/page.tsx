"use client";
import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function FaqsAdmin() {
  return (
    <ResourceManager
      resource="faqs"
      title="FAQs"
      subtitle="Manage frequently asked questions displayed on the frontend."
      columns={[
        { key: "question", label: "Question" },
        { key: "category", label: "Category" },
        { key: "isActive", label: "Active", render: (i) => (i.isActive ? "Yes" : "No") },
      ]}
      fields={[
        { name: "question", label: "Question", type: "text", required: true },
        { name: "answer", label: "Answer", type: "textarea", required: true },
        { name: "category", label: "Category", type: "text", defaultValue: "General" },
        { name: "order", label: "Order", type: "number", defaultValue: 0 },
        { name: "isActive", label: "Active", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}
