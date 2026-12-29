import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getIndustries } from "@/server/queries/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Industries We Serve",
  description: "Tailored software and digital marketing solutions for startups, real estate, education, healthcare, retail, and enterprises.",
};

export default async function IndustriesPage() {
  const industries = (await getIndustries()) as any[];

  return (
    <div className="bg-white">
      <section className="border-b border-slate-100 bg-gradient-to-br from-orange-50 via-white to-white py-10 sm:py-12">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
            Industries
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Solutions Built for Your Industry
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            From high-velocity startups to multi-branch enterprises, we understand your domain workflows.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind) => (
              <div
                key={ind._id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-8 shadow-sm"
              >
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{ind.name}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {ind.description}
                  </p>
                  {Array.isArray(ind.solutions) && ind.solutions.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {ind.solutions.map((s: string) => (
                        <span
                          key={s}
                          className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <Link
                  href="/contact?type=quote"
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 hover:text-orange-600"
                >
                  Discuss Solutions <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
