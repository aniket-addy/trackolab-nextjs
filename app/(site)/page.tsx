import React from "react";
import { getHomepageData } from "@/server/queries/publicData";
import { DynamicSectionRenderer } from "@/components/frontend/DynamicSectionRenderer";
import { HeroBanner } from "@/components/frontend/HeroBanner";
import Link from "next/link";
import { Database, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getHomepageData();

  if (!data.dbConnected) {
    return (
      <>
        <HeroBanner banners={[]} />
        <section className="py-16 bg-slate-50 border-b border-slate-200">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
              <Database className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
              Connect MongoDB Atlas to Activate Live CMS Data
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Add your <code className="rounded bg-white px-1.5 py-0.5 border border-slate-200">MONGODB_URI</code> in{" "}
              <code className="rounded bg-white px-1.5 py-0.5 border border-slate-200">.env.local</code>, then run{" "}
              <code className="rounded bg-white px-1.5 py-0.5 border border-slate-200">npm run seed</code> to populate all 16 editable homepage sections, products, services, blog posts, and your Super Admin account.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/contact?type=quote"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
              >
                Get a Quote <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
              >
                Open Admin Panel
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <DynamicSectionRenderer
      sections={data.sections}
      context={{
        banners: data.banners,
        products: data.products,
        services: data.services,
        industries: data.industries,
        portfolio: data.portfolio,
        caseStudies: data.caseStudies,
        testimonials: data.testimonials,
        faqs: data.faqs,
        blogs: data.blogs,
      }}
    />
  );
}
