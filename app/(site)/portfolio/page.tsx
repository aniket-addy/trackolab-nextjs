import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPortfolioItems } from "@/server/queries/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Portfolio & Case Studies",
  description: "Featured software, CRM, website development, and performance marketing projects delivered by Trackolab.",
};

export default async function PortfolioPage() {
  const items = (await getPortfolioItems()) as any[];

  return (
    <div className="bg-white">
      <section className="border-b border-slate-100 bg-gradient-to-br from-orange-50 via-white to-white py-10 sm:py-12">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
            Portfolio & Case Studies
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Work That Delivers Real Impact
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Explore how Trackolab transforms operations and accelerates growth across industries.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 p-12 text-center text-slate-600">
              No portfolio items published yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article
                  key={item._id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm"
                >
                  <div>
                    {item.image && (
                      <div className="mb-5 overflow-hidden rounded-2xl aspect-video bg-slate-100">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-orange-600">
                        {item.isCaseStudy ? "Case Study" : item.category}
                      </span>
                      <span className="text-slate-500">{item.industry}</span>
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-slate-900">{item.title}</h2>
                    {item.client && (
                      <p className="text-xs font-medium text-slate-400 mt-0.5">Client: {item.client}</p>
                    )}
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">{item.summary}</p>
                    {Array.isArray(item.results) && item.results.length > 0 && (
                      <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-3.5">
                        {item.results.map((r: any, idx: number) => (
                          <div key={idx}>
                            <div className="text-lg font-extrabold text-orange-600">{r.value}</div>
                            <div className="text-[11px] font-medium text-slate-500">{r.label}</div>
                          </div>
                        ))}
                      </div>
                    )}
                    {Array.isArray(item.technologies) && item.technologies.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.technologies.map((tech: string) => (
                          <span
                            key={tech}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <Link
                    href="/contact?type=quote"
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 hover:text-orange-600"
                  >
                    Build Something Similar <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
