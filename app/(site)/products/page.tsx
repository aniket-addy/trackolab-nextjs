import React from "react";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2 } from "lucide-react";
import { getProducts } from "@/server/queries/publicData";
import { PricingSection } from "@/components/frontend/PricingSection";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Software Products — CRM & HRMS",
  description:
    "Explore Trackolab CRM and Trackolab HRMS software platforms with live demos, features, and transparent pricing.",
};

export default async function ProductsPage() {
  const products = (await getProducts()) as any[];

  return (
    <div className="bg-white">
      {/* Compact Header */}
      <section className="border-b border-slate-100 bg-gradient-to-b from-slate-50 via-white to-white py-10 sm:py-12">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
            Our Software Products
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-slate-600">
            Two purpose-built platforms — Trackolab CRM for faster sales and Trackolab HRMS for effortless people operations.
          </p>
        </div>
      </section>

      {/* Alternating CRM & HRMS Product Showcases */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          {products.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 p-12 text-center text-slate-600">
              No published products yet. Connect MongoDB and run{" "}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded">npm run seed</code> or add products in the Admin Panel.
            </div>
          ) : (
            <div className="space-y-14 sm:space-y-16">
              {products.map((prod, idx) => {
                const isCrm = prod.slug?.includes("crm") || idx === 0;
                const reversed = idx % 2 === 1;

                return (
                  <div
                    key={prod._id || prod.slug}
                    className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12"
                  >
                    {/* Visual Column */}
                    <div className={`lg:col-span-6 ${reversed ? "lg:order-2" : "lg:order-1"}`}>
                      {prod.heroImage ? (
                        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-lg">
                          <img
                            src={prod.heroImage}
                            alt={prod.name}
                            className="h-full w-full min-h-[340px] object-cover"
                          />
                        </div>
                      ) : isCrm ? (
                        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-slate-200/60 min-h-[360px] flex flex-col justify-between">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                            <div className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                              <span className="text-xs font-extrabold text-slate-900">
                                Trackolab CRM · Sales Pipeline
                              </span>
                            </div>
                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              +38% Conversion
                            </span>
                          </div>
                          <div className="mt-5 grid grid-cols-3 gap-3">
                            {[
                              { stage: "New Leads", count: "24", val: "₹6.2L", color: "border-slate-200" },
                              { stage: "Qualified", count: "18", val: "₹9.4L", color: "border-orange-300" },
                              { stage: "Converted", count: "11", val: "₹12.8L", color: "border-emerald-300" },
                            ].map((col) => (
                              <div key={col.stage} className={`rounded-xl border ${col.color} bg-slate-50/70 p-3.5`}>
                                <div className="text-[10px] font-bold text-slate-500">{col.stage}</div>
                                <div className="mt-1 text-xl font-black text-slate-950">{col.count}</div>
                                <div className="text-[11px] font-semibold text-orange-600">{col.val}</div>
                              </div>
                            ))}
                          </div>
                          <div className="mt-5 space-y-2.5">
                            {[
                              { name: "PropPulse Realty", src: "Meta Ads", status: "Qualified" },
                              { name: "EduScale Institute", src: "Google Ads", status: "Proposal Sent" },
                              { name: "CareFirst Clinics", src: "Organic SEO", status: "Converted" },
                            ].map((r) => (
                              <div
                                key={r.name}
                                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3 text-xs"
                              >
                                <div>
                                  <div className="font-bold text-slate-900">{r.name}</div>
                                  <div className="text-[10px] text-slate-400">Source: {r.src}</div>
                                </div>
                                <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                                  {r.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6 sm:p-8 text-white shadow-xl shadow-slate-900/20 min-h-[360px] flex flex-col justify-between">
                          <div className="flex items-center justify-between border-b border-white/10 pb-4">
                            <div className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
                              <span className="text-xs font-extrabold text-white">
                                Trackolab HRMS · People Ops
                              </span>
                            </div>
                            <span className="rounded-md bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold text-orange-300">
                              98.2% Present
                            </span>
                          </div>
                          <div className="mt-5 grid grid-cols-3 gap-3">
                            {[
                              { label: "Total Staff", value: "128", sub: "Active" },
                              { label: "On Leave", value: "4", sub: "Approved" },
                              { label: "Payroll", value: "Ready", sub: "Verified" },
                            ].map((m) => (
                              <div key={m.label} className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                                <div className="text-[10px] font-semibold text-slate-400">{m.label}</div>
                                <div className="mt-1 text-xl font-black text-white">{m.value}</div>
                                <div className="text-[10px] text-orange-400 font-semibold">{m.sub}</div>
                              </div>
                            ))}
                          </div>
                          <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
                            <div className="flex items-center justify-between text-[11px] mb-3">
                              <span className="font-semibold text-slate-300">Weekly Attendance Sync</span>
                              <span className="text-orange-400 font-bold">Mon – Sun</span>
                            </div>
                            <div className="flex items-end gap-2 h-28">
                              {[76, 84, 90, 88, 95, 92, 98].map((h, i) => (
                                <div key={i} className="flex-1 flex flex-col justify-end h-full">
                                  <div
                                    className={`w-full rounded-t-md ${i === 6 ? "bg-orange-400" : "bg-white/25"}`}
                                    style={{ height: `${h}%` }}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Content Column */}
                    <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : "lg:order-2"}`}>
                      <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                        Product 0{idx + 1}
                      </span>
                      <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                        {prod.name}
                      </h2>
                      {prod.tagline && (
                        <p className="mt-2 text-base font-semibold text-slate-700">
                          {prod.tagline}
                        </p>
                      )}
                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                        {prod.description || prod.shortDescription}
                      </p>

                      {Array.isArray(prod.features) && prod.features.length > 0 && (
                        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {prod.features.slice(0, 4).map((f: any, fi: number) => (
                            <div
                              key={fi}
                              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-semibold text-slate-800"
                            >
                              <Check className="h-4 w-4 text-orange-500 shrink-0" />
                              <span>{f.title}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {Array.isArray(prod.benefits) && prod.benefits.length > 0 && (
                        <ul className="mt-5 space-y-2">
                          {prod.benefits.slice(0, 3).map((b: string, bi: number) => (
                            <li key={bi} className="flex items-start gap-2 text-sm text-slate-700">
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-7 flex flex-wrap gap-3">
                        <Link
                          href={`/contact?type=demo&product=${prod.slug}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                        >
                          Book Free Demo <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/products/${prod.slug}`}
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

      {/* Interactive Pricing */}
      {products.length > 0 && (
        <section className="border-t border-slate-100 bg-slate-50/50 py-10 sm:py-12">
          <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
            <PricingSection products={products} />
          </div>
        </section>
      )}
    </div>
  );
}
