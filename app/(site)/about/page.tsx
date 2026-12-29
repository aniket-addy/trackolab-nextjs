import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers, Code2, TrendingUp } from "lucide-react";

export const metadata = {
  title: "About Us",
  description: "Learn how Trackolab combines CRM & HRMS software, custom engineering, and digital growth marketing.",
};

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-slate-100 bg-gradient-to-br from-orange-50 via-white to-white py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
            About Trackolab
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Your Technology & Digital Growth Partner
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-lg text-slate-600 leading-relaxed">
            Trackolab helps startups, SMBs, and enterprises streamline operations with flagship CRM & HRMS products, build modern web and software platforms, and scale customer acquisition through measurable digital marketing.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              { icon: Layers, title: "Software Products", desc: "Purpose-built Trackolab CRM and Trackolab HRMS designed to eliminate operational silos and manual spreadsheets." },
              { icon: Code2, title: "Web & Software Engineering", desc: "Fast, SEO-friendly Next.js websites, e-commerce platforms, custom web apps, and workflow automation." },
              { icon: TrendingUp, title: "Performance Growth", desc: "Data-driven SEO, Google Ads, Meta Ads, social media marketing, and branding tied directly to real pipeline." },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-slate-200 bg-slate-50/50 p-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white">
                  <item.icon className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-slate-900">{item.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 rounded-3xl bg-slate-950 p-10 text-white sm:p-14">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
              <div>
                <h2 className="text-3xl font-extrabold">How We Drive Measurable Outcomes</h2>
                <p className="mt-4 text-slate-300 leading-relaxed">
                  Instead of separating software development from marketing execution, Trackolab unites both under a single accountable team. Every landing page, CRM stage, and ad campaign is built to work together.
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
                  {[
                    "Clean, scalable TypeScript & Next.js architecture",
                    "Full dynamic CMS control without code changes",
                    "End-to-end UTM & conversion attribution",
                    "Dedicated onboarding and long-term partnership",
                  ].map((pt) => (
                    <li key={pt} className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-orange-400 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 lg:justify-end">
                <Link
                  href="/contact?type=quote"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white hover:bg-orange-600"
                >
                  Get a Quote <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact?type=demo"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-700 px-6 py-3.5 text-sm font-bold text-white hover:bg-slate-800"
                >
                  Book a Demo
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
