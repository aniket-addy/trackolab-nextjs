import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Eye,
  Globe,
  Handshake,
  Headphones,
  Home,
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
    "Building smart products for a smarter tomorrow — learn about Trackolab's story, mission, vision, products, values, and team.",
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
    icon: ShieldCheck,
    title: "Modern Technology",
    subtitle: "Scalable & Secure",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    subtitle: "Always here to help",
  },
];

const PRODUCTS_PREVIEW = [
  {
    icon: BarChart3,
    iconBg: "bg-blue-600",
    linkColor: "text-blue-600 hover:text-blue-700",
    title: "Trackolab CRM",
    desc: "Manage leads, clients and sales with ease.",
    href: "/blog/trackolab-crm-guide",
  },
  {
    icon: Users,
    iconBg: "bg-purple-600",
    linkColor: "text-purple-600 hover:text-purple-700",
    title: "Trackolab HRMS",
    desc: "Simplify HR and employee management.",
    href: "/blog/trackolab-hrms-guide",
  },
  {
    icon: Globe,
    iconBg: "bg-emerald-600",
    linkColor: "text-emerald-600 hover:text-emerald-700",
    title: "Custom Solutions",
    desc: "Get tailored solutions for your unique needs.",
    href: "/services",
  },
];

const VALUES = [
  { icon: Lightbulb, title: "Innovation", subtitle: "Always think ahead" },
  { icon: ShieldCheck, title: "Quality", subtitle: "Build things right" },
  { icon: Users, title: "Customer First", subtitle: "Grow together" },
  { icon: TrendingUp, title: "Continuous Growth", subtitle: "Learn. Improve. Lead." },
];

export default function AboutPage() {
  return (
    <div className="bg-white text-slate-900 overflow-x-clip">
      {/* 1. Breadcrumb + Hero + 4-Col Highlights Strip */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#EEF4FC] via-[#F7F9FD] to-white pt-6 pb-12 sm:pt-8 sm:pb-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 right-[16%] h-44 w-44 rounded-full bg-orange-200/45 blur-2xl"
        />

        <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-1.5 text-xs font-medium text-slate-500"
          >
            <Link href="/" className="inline-flex items-center gap-1 hover:text-orange-600 transition">
              <Home className="h-3.5 w-3.5" /> Home
            </Link>
            <span>&gt;</span>
            <span className="font-semibold text-slate-800">About</span>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Left Hero Copy */}
            <div className="lg:col-span-6">
              <div className="inline-block border-b-2 border-orange-500 pb-0.5 text-sm font-bold text-orange-600">
                About Us
              </div>

              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[54px] leading-[1.08]">
                Building Smart Products for a{" "}
                <span className="text-orange-500">Smarter</span> Tomorrow
              </h1>

              <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-slate-600">
                We are a product-based company focused on creating innovative and scalable solutions
                like CRM, HRMS and more — to help businesses grow, work better and achieve more.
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

                <div className="absolute -bottom-5 right-4 sm:right-6 rounded-2xl border border-slate-100 bg-white px-5 py-3.5 shadow-xl shadow-slate-900/10 text-center">
                  <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                    <Users className="h-5 w-5" />
                  </div>
                  <div className="mt-1.5 text-xl font-black tracking-tight text-slate-950 leading-none">
                    1000+
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-slate-500">Happy Users</div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Floating Highlights Bar */}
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

      {/* 2. Our Story (Left Copy + Right Wide Image) */}
      <section id="our-story" className="py-12 sm:py-16">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <span className="h-0.5 w-6 rounded-full bg-orange-500" />
                Our Story
              </div>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl leading-tight">
                From an Idea to a Growing Tech Company
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600">
                Trackolab was born out of a simple idea — to make powerful technology easy for every
                business. What started as a vision soon turned into a growing product company,
                helping thousands of users streamline their operations and achieve more with less
                effort.
              </p>
              <div className="mt-6">
                <Link
                  href="/blog/about-trackolab"
                  className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                >
                  Learn More About Us <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-lg aspect-[16/9]">
                <img
                  src="/images/about-trackolab.jpg"
                  alt="Trackolab team collaborating in office"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Mission & Our Vision Band */}
      <section className="pb-12 sm:pb-16">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="rounded-3xl border border-slate-200/70 bg-gradient-to-r from-[#F6F8FC] via-white to-[#FFF7F0] p-6 sm:p-10 shadow-sm">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              {/* Mission */}
              <div className="lg:col-span-5 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-500">
                  <Target className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-orange-500">Our Mission</div>
                  <h3 className="mt-1 text-xl font-extrabold text-slate-950 leading-snug">
                    Empower Businesses with Smart Solutions
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">
                    To deliver innovative, reliable and user-friendly products that help businesses
                    grow faster and work smarter.
                  </p>
                </div>
              </div>

              {/* Vision */}
              <div className="lg:col-span-5 lg:border-l lg:border-slate-200 lg:pl-8 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-500">
                  <Eye className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-orange-500">Our Vision</div>
                  <h3 className="mt-1 text-xl font-extrabold text-slate-950 leading-snug">
                    A Digital Future for Everyone
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">
                    To be a leading product company, known for innovation, trust and long-term
                    impact.
                  </p>
                </div>
              </div>

              {/* Visual Dashboard Mini Card */}
              <div className="lg:col-span-2 hidden lg:flex justify-end">
                <div className="relative rounded-2xl border border-slate-200 bg-white p-3 shadow-md w-36">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="h-2 w-2 rounded-full bg-orange-400" />
                    <span className="h-2 w-2 rounded-full bg-amber-300" />
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-2 w-full rounded bg-slate-100" />
                    <div className="h-2 w-3/4 rounded bg-orange-100" />
                    <div className="flex items-end gap-1 h-10 pt-2">
                      <div className="flex-1 h-4 rounded-t bg-sky-300" />
                      <div className="flex-1 h-6 rounded-t bg-orange-400" />
                      <div className="flex-1 h-5 rounded-t bg-blue-500" />
                      <div className="flex-1 h-8 rounded-t bg-emerald-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Our Products — Left Heading + Right 3 Product Cards */}
      <section className="pb-12 sm:pb-16">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <span className="h-0.5 w-6 rounded-full bg-orange-500" />
                Our Products
              </div>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-950 leading-tight">
                Powerful Products for Modern Businesses
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                We build easy-to-use, scalable and feature-rich products to help you manage,
                automate and grow your business.
              </p>
              <div className="mt-6">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                >
                  Explore All Products <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {PRODUCTS_PREVIEW.map((p) => (
                <div
                  key={p.title}
                  className="flex flex-col items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    <div
                      className={`mx-auto flex h-12 w-12 items-center justify-center rounded-xl ${p.iconBg} text-white shadow-sm`}
                    >
                      <p.icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-base font-extrabold text-slate-950">{p.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{p.desc}</p>
                  </div>
                  <Link
                    href={p.href}
                    className={`mt-5 inline-flex items-center gap-1 text-xs font-bold ${p.linkColor} transition`}
                  >
                    Learn More <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us — Our Values, Your Growth */}
      <section className="pb-12 sm:pb-16">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="rounded-3xl border border-slate-200/70 bg-gradient-to-r from-[#F3F6FB] via-[#F7F9FD] to-[#F3F6FB] p-6 sm:p-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <span className="h-0.5 w-6 rounded-full bg-orange-500" />
                  Why Choose Us
                </div>
                <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                  Our Values, Your Growth
                </h2>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                  We believe in innovation, transparency and long-term partnership. Here&apos;s what
                  makes us different:
                </p>
              </div>

              <div className="lg:col-span-8 grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-slate-200/90">
                {VALUES.map((v) => (
                  <div key={v.title} className="flex flex-col items-center text-center sm:px-4">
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

      {/* 6. Our Team — A Team That Cares */}
      <section className="pb-12 sm:pb-16">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <span className="h-0.5 w-6 rounded-full bg-orange-500" />
                Our Team
              </div>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-950 leading-tight">
                A Team That Cares
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                We are a passionate team of developers, designers and problem-solvers, united by a
                common goal — to build better products for a better tomorrow.
              </p>
              <div className="mt-6">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                >
                  Meet Our Team <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm aspect-[16/10]">
                <img
                  src="/images/about-trackolab.jpg"
                  alt="Trackolab engineering team"
                  className="h-full w-full object-cover object-left"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm aspect-[16/10]">
                <img
                  src="/images/about-trackolab.jpg"
                  alt="Trackolab product team"
                  className="h-full w-full object-cover object-right"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Bottom Dark Navy CTA Banner */}
      <section className="pb-12 sm:pb-16">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="relative overflow-hidden rounded-3xl bg-[#07152B] px-6 py-10 sm:px-12 sm:py-12 text-white shadow-xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -bottom-16 h-56 w-56 rounded-full border-2 border-orange-500/40"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 -bottom-10 h-40 w-40 rounded-full border-2 border-orange-500/30"
            />

            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Let&apos;s Build Something <span className="text-orange-400">Great</span> Together
                </h2>
                <p className="mt-1.5 text-sm text-slate-300">
                  Explore our products or get in touch with our team.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition hover:bg-orange-400"
                >
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/15"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
