import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Eye,
  Handshake,
  Headphones,
  Lightbulb,
  Play,
  Rocket,
  ShieldCheck,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";

export const metadata = {
  title: "About Us",
  description:
    "Building smart products for a smarter tomorrow — learn about Trackolab's story, mission, vision, and values.",
};

const HIGHLIGHTS = [
  {
    icon: Rocket,
    title: "Innovative Products",
    subtitle: "Built for real business needs",
  },
  {
    icon: Handshake,
    title: "Trusted by Businesses",
    subtitle: "Across multiple industries",
  },
  {
    icon: Code2,
    title: "Modern Technology",
    subtitle: "Scalable & Secure",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    subtitle: "Always here to help",
  },
];

const VALUES = [
  {
    icon: Lightbulb,
    title: "Innovation",
    subtitle: "Always think ahead",
  },
  {
    icon: ShieldCheck,
    title: "Quality",
    subtitle: "Build things right",
  },
  {
    icon: Users,
    title: "Customer First",
    subtitle: "Grow together",
  },
  {
    icon: TrendingUp,
    title: "Continuous Growth",
    subtitle: "Learn. Improve. Lead.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white text-slate-900 overflow-x-clip">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F2F6FC] via-[#F7F9FD] to-white pt-10 pb-14 sm:pt-14 sm:pb-16">
        {/* Soft decorative orange shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 right-[18%] h-40 w-40 rounded-full bg-orange-200/45 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 -left-16 h-48 w-48 rounded-full bg-sky-100/70 blur-3xl"
        />

        <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-orange-100/80 px-3.5 py-1 text-xs font-bold text-slate-800">
                <span className="h-2 w-2 rounded-full bg-orange-500" />
                About Us
              </div>

              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[52px] leading-[1.08]">
                Building Smart Products for a Smarter Tomorrow
              </h1>

              <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-slate-600">
                We are a product-based technology company focused on creating innovative and
                scalable solutions like CRM, HRMS and custom digital platforms — to help businesses
                grow, work better and achieve more.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition hover:bg-orange-600"
                >
                  Explore Our Products <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#our-story"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-2xs transition hover:border-slate-900 hover:bg-slate-50"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-950 text-white">
                    <Play className="h-2.5 w-2.5 fill-current ml-0.5" />
                  </span>
                  Watch Our Story
                </a>
              </div>
            </div>

            {/* Right Image Card + Floating 1000+ Badge */}
            <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
              {/* Angled decorative orange backing */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 right-6 h-full w-[88%] rounded-[2rem] bg-orange-400/25 -rotate-2 hidden sm:block"
              />
              <div className="relative w-full max-w-[560px]">
                <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-slate-100 shadow-2xl shadow-slate-900/10 aspect-[16/10]">
                  <img
                    src="/images/about-trackolab.jpg"
                    alt="Trackolab team and office"
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Floating Happy Users Badge */}
                <div className="absolute -bottom-5 right-4 sm:right-6 rounded-2xl border border-slate-100 bg-white px-5 py-3.5 shadow-xl shadow-slate-900/10 text-center">
                  <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                    <Users className="h-5 w-5" />
                  </div>
                  <div className="mt-1.5 text-xl font-black tracking-tight text-slate-950 leading-none">
                    1000+
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-slate-500">
                    Happy Users
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Floating 4-Column Highlights Strip */}
          <div className="relative mt-14 sm:mt-16 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-lg shadow-slate-900/[0.04]">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-slate-200/80">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="flex items-center gap-3.5 lg:justify-center lg:px-5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-950 leading-tight">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">{item.subtitle}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Story + Mission & Vision */}
      <section id="our-story" className="py-12 sm:py-16">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Left Workspace Image */}
            <div className="lg:col-span-4 relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 -left-2.5 h-24 w-24 rounded-3xl bg-orange-200/45 -z-10"
              />
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-md aspect-[4/3]">
                <img
                  src="/images/trackolab-crm.jpg"
                  alt="Trackolab workspace and product engineering"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Center Story Copy */}
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-bold text-orange-600">
                <span className="h-0.5 w-6 rounded-full bg-orange-500" />
                Our Story
              </div>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-[34px] leading-tight">
                From an Idea to a Growing Tech Company
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-slate-600">
                At Trackolab, we started with a simple vision — to build powerful and easy-to-use
                products that solve real business problems. Today, we are a team of passionate
                developers, designers and problem-solvers, working towards a smarter, more connected
                digital future.
              </p>
              <div className="mt-6">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                >
                  Our Products <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Mission & Vision Stack */}
            <div className="lg:col-span-3 lg:border-l lg:border-slate-200 lg:pl-8 space-y-7">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-orange-500">
                    Our Mission
                  </div>
                  <h3 className="mt-0.5 text-sm font-extrabold text-slate-950 leading-snug">
                    Empower Businesses with Smart Solutions
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    To deliver innovative, reliable and user-friendly products that help businesses
                    grow faster and work smarter.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                  <Eye className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-orange-500">
                    Our Vision
                  </div>
                  <h3 className="mt-0.5 text-sm font-extrabold text-slate-950 leading-snug">
                    A Digital Future for Everyone
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    To be a leading product company, known for innovation, trust and long-term
                    impact.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Our Values Band */}
      <section className="pb-12 sm:pb-16">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-gradient-to-r from-[#F3F6FB] via-[#F7F9FD] to-[#F3F6FB] p-6 sm:p-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              {/* Left Values Heading */}
              <div className="lg:col-span-4">
                <div className="flex items-center gap-2 text-xs font-bold text-orange-600">
                  <span className="h-0.5 w-6 rounded-full bg-orange-500" />
                  Our Values
                </div>
                <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                  What Drives Us
                </h2>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                  Our values guide everything we do — from the products we build to the people we
                  work with.
                </p>
              </div>

              {/* Right 4 Value Columns */}
              <div className="lg:col-span-8 grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-slate-200/90">
                {VALUES.map((v) => (
                  <div
                    key={v.title}
                    className="flex flex-col items-center text-center sm:px-4"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100/90 text-orange-500">
                      <v.icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 text-sm font-extrabold text-slate-950">{v.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{v.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
