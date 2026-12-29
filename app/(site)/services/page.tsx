import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getServices } from "@/server/queries/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Services",
  description: "Website development, custom software, SEO, Google Ads, Meta Ads, and digital growth services.",
};

export default async function ServicesPage() {
  const services = (await getServices()) as any[];

  return (
    <div className="bg-white">
      <section className="border-b border-slate-100 bg-gradient-to-br from-orange-50 via-white to-white py-10 sm:py-12">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
            Our Services
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Engineering & Growth Services
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Full-stack development, automation, and performance marketing built around measurable ROI.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {services.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 p-12 text-center text-slate-600">
              No published services yet. Seed the database or create services in Admin Panel.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((svc) => (
                <Link
                  key={svc._id}
                  href={`/services/${svc.slug}`}
                  className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:border-orange-300 hover:shadow-lg"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                    {svc.category}
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-slate-900 group-hover:text-orange-600">
                    {svc.name}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {svc.shortDescription}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:text-orange-600">
                    Explore Service <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
