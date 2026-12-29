"use client";

import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default function HeaderFooterAdminPage() {
  return (
    <ResourceManager
      resource="menus"
      title="Header & Footer Menus"
      subtitle="Manage navigation links for the main header and footer columns as structured JSON."
      columns={[
        { key: "title", label: "Menu Title" },
        { key: "location", label: "Location" },
        {
          key: "items",
          label: "Links Count",
          render: (item) => <span>{Array.isArray(item.items) ? item.items.length : 0}</span>,
        },
      ]}
      fields={[
        {
          name: "location",
          label: "Location",
          type: "select",
          required: true,
          defaultValue: "header",
          options: [
            { label: "Main Header", value: "header" },
            { label: "Footer — Products", value: "footer_products" },
            { label: "Footer — Services", value: "footer_services" },
            { label: "Footer — Company", value: "footer_company" },
            { label: "Footer — Legal", value: "footer_legal" },
          ],
        },
        { name: "title", label: "Menu Title", type: "text", required: true },
        { name: "items", label: "Menu Items (JSON Array)", type: "json", required: true },
      ]}
    />
  );
}
