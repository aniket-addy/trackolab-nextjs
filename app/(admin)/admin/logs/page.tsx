"use client";
import React from "react";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { formatDateTime } from "@/client/lib/utils";

export default function ActivityLogsAdmin() {
  return (
    <ResourceManager
      resource="logs"
      title="Activity & Audit Logs"
      subtitle="Immutable audit trail of logins, content updates, lead changes, and system settings."
      readOnly
      columns={[
        { key: "createdAt", label: "Timestamp", render: (i) => <span className="text-xs text-slate-500">{formatDateTime(i.createdAt)}</span> },
        { key: "userEmail", label: "User" },
        { key: "action", label: "Action", render: (i) => <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold">{i.action}</span> },
        { key: "module", label: "Module" },
        { key: "details", label: "Details" },
      ]}
      fields={[]}
    />
  );
}
