"use client";

import React, { useState } from "react";
import { Minus, Plus } from "lucide-react";

export function ProductsFaqAccordion({
  faqs,
}: {
  faqs: { title: string; description: string }[];
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  if (!faqs || faqs.length === 0) return null;

  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="text-center text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
        Frequently Asked Questions
      </h2>
      <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
        {faqs.map((faq, i) => {
          const open = openIdx === i;
          return (
            <div key={i}>
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : i)}
                className="flex w-full items-center justify-between py-4 text-left text-sm sm:text-base font-semibold text-slate-900 hover:text-orange-600 transition cursor-pointer"
              >
                <span>{faq.title}</span>
                {open ? (
                  <Minus className="h-4 w-4 text-orange-500 shrink-0 ml-4" />
                ) : (
                  <Plus className="h-4 w-4 text-slate-400 shrink-0 ml-4" />
                )}
              </button>
              {open && (
                <div className="pb-4 text-sm leading-relaxed text-slate-600">
                  {faq.description}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
