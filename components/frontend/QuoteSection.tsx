"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, AlertCircle, Mail, MapPin } from "lucide-react";
import { api } from "@/client/api";
import { captureUtmData, persistUtmData } from "@/client/lib/utm";

export function QuoteSection({
  title = "Ready to Scale Your Digital Presence?",
  subtitle = "Whether you have a question, feedback, or a new project idea, our team is ready to help.",
  office = "Bengaluru, Karnataka, India",
  email = "hello@trackolab.com",
}: {
  title?: string;
  subtitle?: string;
  office?: string;
  email?: string;
}) {
  const [name, setName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState("Trackolab CRM");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    persistUtmData();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const utm = captureUtmData();
      const isProduct = interest.includes("CRM") || interest.includes("HRMS");
      const res = await api.post<{ ok: boolean; message: string }>("/api/public/leads", {
        name,
        email: userEmail,
        phone,
        source: "Get a Quote",
        productInterest: isProduct ? interest : "",
        serviceInterest: isProduct ? "" : interest,
        message,
        website,
        ...utm,
      });
      setResult({
        ok: true,
        text: res.message || "Thank you! Our team will reach out shortly.",
      });
      setName("");
      setUserEmail("");
      setPhone("");
      setMessage("");
    } catch (err: any) {
      setResult({
        ok: false,
        text: err?.message || "Unable to send inquiry. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className="relative overflow-hidden py-12 sm:py-16 text-white"
      style={{
        background:
          "radial-gradient(circle at 90% 15%, rgba(14,165,233,0.16) 0%, transparent 45%), radial-gradient(circle at 10% 85%, rgba(249,115,22,0.12) 0%, transparent 45%), linear-gradient(135deg, #050a18 0%, #091124 60%, #050b1a 100%)",
      }}
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-5">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px] leading-[1.1]">
              {title}
            </h2>
            <p className="mt-4 max-w-md text-sm sm:text-base leading-relaxed text-slate-300">
              {subtitle}
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-500/30 bg-orange-500/10 text-orange-400">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Office
                  </div>
                  <div className="text-sm font-semibold text-white">{office}</div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-500/30 bg-orange-500/10 text-orange-400">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Email
                  </div>
                  <a
                    href={`mailto:${email}`}
                    className="text-sm font-semibold text-white hover:text-orange-400 transition"
                  >
                    {email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column — Dark Glass Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/10 bg-[#0b1325]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-sm">
              {result && (
                <div
                  className={`mb-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold ${
                    result.ok
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                      : "border-red-500/30 bg-red-500/10 text-red-200"
                  }`}
                >
                  {result.ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                  )}
                  <span>{result.text}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full rounded-xl border border-white/10 bg-[#060c1a] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full rounded-xl border border-white/10 bg-[#060c1a] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 9876543210"
                      className="w-full rounded-xl border border-white/10 bg-[#060c1a] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                      Service / Product
                    </label>
                    <select
                      value={interest}
                      onChange={(e) => setInterest(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#060c1a] px-4 py-3 text-sm text-white focus:border-orange-500 focus:outline-none"
                    >
                      <option value="Trackolab CRM">Trackolab CRM</option>
                      <option value="Trackolab HRMS">Trackolab HRMS</option>
                      <option value="Website Development">Website Development</option>
                      <option value="Custom Software Development">Custom Software Development</option>
                      <option value="SEO Services">SEO Services</option>
                      <option value="Google Ads">Google Ads</option>
                      <option value="Meta Ads">Meta Ads</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Project Brief
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us briefly about your project..."
                    className="w-full rounded-xl border border-white/10 bg-[#060c1a] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-7 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "Sending..." : "Send Inquiry"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
