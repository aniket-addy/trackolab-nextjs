"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Send, AlertCircle } from "lucide-react";
import { api } from "@/client/api";
import { captureUtmData, persistUtmData } from "@/client/lib/utm";

export type LeadFormSource =
  | "Contact Form"
  | "Get a Quote"
  | "Book a Demo"
  | "CRM Enquiry"
  | "HRMS Enquiry"
  | "Website Development Enquiry";

export function LeadForm({
  defaultSource = "Contact Form",
  defaultProduct = "",
  defaultService = "",
  title,
  subtitle,
  compact = false,
}: {
  defaultSource?: LeadFormSource;
  defaultProduct?: string;
  defaultService?: string;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [source, setSource] = useState<LeadFormSource>(defaultSource);
  const [serviceInterest, setServiceInterest] = useState(defaultService);
  const [productInterest, setProductInterest] = useState(defaultProduct);
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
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
      const res = await api.post<{ ok: boolean; message: string }>("/api/public/leads", {
        name,
        email,
        phone,
        company,
        source,
        serviceInterest,
        productInterest,
        preferredDate,
        preferredTime,
        message,
        website,
        ...utm,
      });
      setResult({ ok: true, text: res.message || "Thank you! Our team will contact you shortly." });
      setName("");
      setEmail("");
      setPhone("");
      setCompany("");
      setMessage("");
      setPreferredDate("");
      setPreferredTime("");
    } catch (err: any) {
      setResult({ ok: false, text: err?.message || "Submission failed. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-slate-100">
      {title && <h3 className="text-2xl font-extrabold text-slate-900">{title}</h3>}
      {subtitle && <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>}

      {result && (
        <div
          className={`mt-5 flex items-start gap-2.5 rounded-xl border p-4 text-sm font-medium ${
            result.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {result.ok ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          )}
          <span>{result.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {/* Honeypot anti-spam */}
        <input
          type="text"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        <div className={`grid grid-cols-1 gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rohan Mehta"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Work Email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
            />
          </div>
        </div>

        <div className={`grid grid-cols-1 gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Company
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company name"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Enquiry Type
            </label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as LeadFormSource)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
            >
              <option value="Contact Form">General Enquiry</option>
              <option value="Get a Quote">Get a Quote</option>
              <option value="Book a Demo">Book a Demo</option>
              <option value="CRM Enquiry">CRM Software Enquiry</option>
              <option value="HRMS Enquiry">HRMS Software Enquiry</option>
              <option value="Website Development Enquiry">Website Development</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Interested In
            </label>
            <select
              value={serviceInterest || productInterest}
              onChange={(e) => {
                const v = e.target.value;
                if (v.includes("CRM") || v.includes("HRMS")) {
                  setProductInterest(v);
                  setServiceInterest("");
                } else {
                  setServiceInterest(v);
                  setProductInterest("");
                }
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
            >
              <option value="">Select an option</option>
              <option value="CRM Software">CRM Software</option>
              <option value="HRMS Software">HRMS Software</option>
              <option value="Business Website Development">Website Development</option>
              <option value="E-commerce Development">E-commerce Development</option>
              <option value="Custom Software Development">Custom Software Development</option>
              <option value="SEO Services">SEO Services</option>
              <option value="Google Ads">Google Ads</option>
              <option value="Meta Ads">Meta Ads</option>
              <option value="Social Media Marketing">Social Media Marketing</option>
            </select>
          </div>
        </div>

        {source === "Book a Demo" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                Preferred Date
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                Preferred Time
              </label>
              <input
                type="time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Project Details / Message
          </label>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us about your requirements, timeline, or team size..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {submitting ? "Submitting..." : source === "Book a Demo" ? "Request Demo" : "Submit Enquiry"}
        </button>
      </form>
    </div>
  );
}
