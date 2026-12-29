import React from "react";

export default function SiteLoading() {
  return (
    <div className="min-h-[60vh] bg-white">
      {/* Slim orange top progress bar */}
      <div className="fixed top-0 left-0 right-0 z-[100] h-0.5 bg-orange-100 overflow-hidden">
        <div className="h-full w-1/3 bg-orange-500 animate-pulse" />
      </div>

      {/* Minimalist instant skeleton */}
      <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 xl:px-12 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-slate-100" />
        <div className="mt-4 h-4 w-full max-w-xl rounded-lg bg-slate-100" />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="h-48 rounded-2xl bg-slate-100" />
          <div className="h-48 rounded-2xl bg-slate-100" />
          <div className="h-48 rounded-2xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
