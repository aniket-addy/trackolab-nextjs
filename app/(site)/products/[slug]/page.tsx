import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { getProducts } from "@/server/queries/publicData";
import { LeadForm } from "@/components/frontend/LeadForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const prod = (await getProducts(slug)) as any;
  if (!prod) return { title: "Product" };
  return {
    title: prod.seo?.title || prod.name,
    description: prod.seo?.description || prod.shortDescription,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prod = (await getProducts(slug)) as any;
  if (!prod) notFound();

  const source = slug.includes("hrms") ? "HRMS Enquiry" : slug.includes("crm") ? "CRM Enquiry" : "Book a Demo";

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="border-b border-slate-100 bg-gradient-to-br from-orange-50 via-white to-white py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
                {prod.category || "Software Product"}
              </span>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                {prod.name}
              </h1>
              {prod.tagline && (
                <p className="mt-3 text-xl font-semibold text-orange-600">{prod.tagline}</p>
              )}
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {prod.description || prod.shortDescription}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#demo"
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white hover:bg-orange-600"
                >
                  {prod.ctaLabel || "Book a Free Demo"} <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#pricing"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3.5 text-sm font-bold text-slate-800 hover:bg-slate-50"
                >
                  View Pricing
                </a>
              </div>
            </div>
            <div className="lg:col-span-5">
              {prod.heroImage ? (
                <img
                  src={prod.heroImage}
                  alt={prod.name}
                  className="w-full rounded-3xl border border-slate-200 shadow-2xl"
                />
              ) : (
                <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
                  <h3 className="text-lg font-bold text-slate-900">Key Business Outcomes</h3>
                  <ul className="mt-4 space-y-3">
                    {(prod.benefits || []).map((b: string, i: number) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      {Array.isArray(prod.features) && prod.features.length > 0 && (
        <section className="py-10 sm:py-12 bg-slate-50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl font-extrabold text-slate-900">Core Capabilities</h2>
              <p className="mt-2 text-slate-600">Everything your team needs in one clean workspace.</p>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {prod.features.map((f: any, i: number) => (
                <div key={i} className="rounded-3xl border border-slate-200 bg-white p-6">
                  <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pricing Plans */}
      {Array.isArray(prod.pricingPlans) && prod.pricingPlans.length > 0 && (
        <section id="pricing" className="py-10 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl font-extrabold text-slate-900">Simple, Transparent Pricing</h2>
              <p className="mt-2 text-slate-600">Choose a plan tailored to your team size.</p>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {prod.pricingPlans.map((plan: any, i: number) => (
                <div
                  key={i}
                  className={`flex flex-col justify-between rounded-3xl p-8 border ${
                    plan.highlighted
                      ? "border-orange-500 bg-slate-950 text-white shadow-2xl"
                      : "border-slate-200 bg-white text-slate-900"
                  }`}
                >
                  <div>
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <p className={`mt-1 text-sm ${plan.highlighted ? "text-slate-300" : "text-slate-500"}`}>
                      {plan.description}
                    </p>
                    <div className="mt-5 flex items-baseline gap-1">
                      <span className="text-4xl font-black">{plan.price}</span>
                      <span className={`text-sm ${plan.highlighted ? "text-slate-400" : "text-slate-500"}`}>
                        {plan.period}
                      </span>
                    </div>
                    <ul className="mt-6 space-y-2.5 text-sm">
                      {(plan.features || []).map((ft: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                          <span>{ft}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href={plan.ctaHref || `/contact?type=demo&product=${prod.slug}`}
                    className={`mt-8 block w-full rounded-xl py-3 text-center text-sm font-bold transition ${
                      plan.highlighted
                        ? "bg-orange-500 text-white hover:bg-orange-600"
                        : "bg-slate-900 text-white hover:bg-orange-600"
                    }`}
                  >
                    {plan.ctaLabel || "Book a Demo"}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Demo Form */}
      <section id="demo" className="py-10 sm:py-12 bg-slate-50 border-t border-slate-200">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <LeadForm
            defaultSource={source as any}
            defaultProduct={prod.name}
            title={`Book a Demo of ${prod.name}`}
            subtitle="See how Trackolab fits your team workflow with a live walkthrough."
          />
        </div>
      </section>
    </div>
  );
}
