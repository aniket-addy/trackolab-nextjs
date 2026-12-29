import React from "react";
import { getSession } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  return <AdminShell user={session}>{children}</AdminShell>;
}
