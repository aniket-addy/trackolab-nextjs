import React from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { getProductsPageData } from "@/server/queries/publicData";
import { PricingSection } from "@/components/frontend/PricingSection";
import { ProductsFaqAccordion } from "@/components/frontend/ProductsFaqAccordion";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const data = await getProductsPageData();
  return {
    title: data.page?.seo?.title || "Software Products — CRM & HRMS",
    description:
      data.page?.seo?.description ||
      "Explore Trackolab CRM and Trackolab HRMS software platforms with live demos, features, and transparent pricing.",
  };
}

export default async function ProductsPage() {
  const { hero, benefits, faqs, products } = await getProductsPageData();
  const heroEnabled = hero ? hero.enabled !== false : true;
  const gradFrom = hero?.metadata?.gradientFrom || "#F8FAFC";
  const gradMid = hero?.metadata?.gradientMid || "#FFFFFF";
  const gradTo = hero?.metadata?.gradientTo || "#FFFFFF";
  const heroText = hero?.image ? "#FFFFFF" : hero?.textColor || "#0F172A";
  const isDarkHero = heroText.toLowerCase() === "#ffffff";
  const ctaLabel = hero?.buttons?.[0]?.label || "Request Live Demo";
  const ctaHref = hero?.buttons?.[0]?.href || "/contact?type=demo";
  const pageBg = hero?.backgroundColor || "#FFFFFF";

  return (
    <div style={{ backgroundColor: pageBg }}>
      {/* Dynamic Hero Banner */}
      {heroEnabled && (
        <section
          className="relative overflow-hidden border-b border-slate-100 py-10 sm:py-14"
          style={{
            backgroundImage: hero?.image
              ? `url(${hero.image})`
              : `linear-gradient(135deg, ${gradFrom} 0%, ${gradMid} 50%, ${gradTo} 100%)`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            color: heroText,
          }}
        >
          {hero?.image && <div className="absolute inset-0 bg-slate-950/55" />}
          <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 text-center">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {hero?.title || "Smart CRM & HRMS Built for Growing Teams"}
            </h1>
            <p
              className={`mx-auto mt-3 max-w-2xl text-sm sm:text-base ${
                isDarkHero ? "text-white/80" : "text-slate-600"
              }`}
            >
              {hero?.description ||
                "Two purpose-built platforms — Trackolab CRM for faster sales and Trackolab HRMS for effortless people operations."}
            </p>
            <div className="mt-6">
              <Link
                href={ctaHref}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
              >
                {ctaLabel} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Alternating Product Showcases */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          {products.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 p-12 text-center text-slate-600">
              No published products yet. Add products in the Admin Panel.
            </div>
          ) : (
            <div className="space-y-14 sm:space-y-16">
              {products.map((prod: any, idx: number) => {
                const reversed = idx % 2 === 1;
                return (
                  <div
                    key={prod._id || prod.slug}
                    className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12"
                  >
                    <div className={`lg:col-span-6 ${reversed ? "lg:order-2" : "lg:order-1"}`}>
                      {prod.heroImage ? (
                        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-lg">
                          <img
                            src={prod.heroImage}
                            alt={prod.name}
                            className="h-full w-full min-h-[320px] object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex min-h-[320px] items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 text-sm font-semibold text-slate-400">
                          Upload product image in Admin → Products
                        </div>
                      )}
                    </div>

                    <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : "lg:order-2"}`}>
                      {prod.category && (
                        <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-600">
                          {prod.category}
                        </span>
                      )}
                      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                        {prod.name}
                      </h2>
                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                        {prod.description || prod.shortDescription}
                      </p>

                      {Array.isArray(prod.features) && prod.features.length > 0 && (
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {prod.features.slice(0, 6).map((f: any, fi: number) => (
                            <div
                              key={fi}
                              className="rounded-xl border border-slate-200 bg-white/90 p-3.5 shadow-2xs"
                            >
                              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                                <Check className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                                <span>{f.title}</span>
                              </div>
                              {f.description && (
                                <p className="mt-1 text-[11px] leading-relaxed text-slate-500 pl-5">
                                  {f.description}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-7 flex flex-wrap gap-3">
                        <Link
                          href={prod.ctaHref || `/contact?type=demo&product=${prod.slug}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                        >
                          {prod.ctaLabel || "Book Free Demo"} <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                          href={
                            prod.slug?.includes("crm")
                              ? "/blog/trackolab-crm-guide"
                              : prod.slug?.includes("hrms")
                              ? "/blog/trackolab-hrms-guide"
                              : `/products/${prod.slug}`
                          }
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:border-slate-900 hover:bg-slate-50"
                        >
                          View Full Details
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose 4 Benefits */}
      {benefits.length > 0 && (
        <section className="border-t border-slate-100 bg-slate-50/70 py-10 sm:py-12">
          <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
            <h2 className="text-center text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Why Choose Trackolab
            </h2>
            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map((b: any, i: number) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs"
                >
                  <span className="font-mono text-xs font-extrabold text-orange-500">
                    0{i + 1}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-slate-950">{b.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {b.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Interactive Pricing */}
      {products.length > 0 && (
        <section className="border-t border-slate-100 bg-white py-10 sm:py-12">
          <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
            <PricingSection products={products} />
          </div>
        </section>
      )}

      {/* FAQs */}
      {faqs.length > 0 && (
        <section className="border-t border-slate-100 bg-slate-50/60 py-10 sm:py-12">
          <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
            <ProductsFaqAccordion faqs={faqs} />
          </div>
        </section>
      )}
    </div>
  );
}
