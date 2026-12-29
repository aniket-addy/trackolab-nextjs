import React from "react";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getServices } from "@/server/queries/publicData";
import { LeadForm } from "@/components/frontend/LeadForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const svc = (await getServices(slug)) as any;
  if (!svc) return { title: "Service" };
  return {
    title: svc.seo?.title || svc.name,
    description: svc.seo?.description || svc.shortDescription,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const svc = (await getServices(slug)) as any;
  if (!svc) notFound();

  return (
    <div className="bg-white">
      <section className="border-b border-slate-100 bg-gradient-to-br from-orange-50 via-white to-white py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
            {svc.category}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            {svc.name}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            {svc.description || svc.shortDescription}
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-10">
            {Array.isArray(svc.features) && svc.features.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">What&apos;s Included</h2>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {svc.features.map((f: string, i: number) => (
                    <div key={i} className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                      <CheckCircle2 className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
                      <span className="text-sm font-semibold text-slate-800">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {Array.isArray(svc.benefits) && svc.benefits.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">Expected Impact</h2>
                <ul className="mt-4 space-y-3">
                  {svc.benefits.map((b: string, i: number) => (
                    <li key={i} className="flex items-start gap-2.5 text-slate-700">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="text-sm">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {svc.pricingNote && (
              <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
                  Engagement Model
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{svc.pricingNote}</p>
              </div>
            )}
          </div>
          <div className="lg:col-span-5">
            <LeadForm
              compact
              defaultSource="Get a Quote"
              defaultService={svc.name}
              title={`Request a Quote`}
              subtitle={`Get a tailored proposal for ${svc.name}.`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
