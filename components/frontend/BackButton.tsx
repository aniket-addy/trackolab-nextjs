"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export function BackButton({
  fallbackHref = "/blog",
  label = "Back",
}: {
  fallbackHref?: string;
  label?: string;
}) {
  const router = useRouter();

  function handleBack() {
    if (typeof window === "undefined") {
      router.push(fallbackHref);
      return;
    }

    const startUrl = window.location.href;
    if (window.history.length > 1) {
      window.history.back();
      // If history.back() did not navigate away (e.g. opened from chat/new tab), go to fallback
      window.setTimeout(() => {
        if (window.location.href === startUrl) {
          router.push(fallbackHref);
        }
      }, 200);
    } else {
      router.push(fallbackHref);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-orange-600 transition cursor-pointer"
    >
      <ArrowLeft className="h-4 w-4" /> {label}
    </button>
  );
}
