import React from "react";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { LeadForm, LeadFormSource } from "@/components/frontend/LeadForm";
import { getSiteShellData } from "@/server/queries/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Us",
  description: "Get a quote, book a demo of CRM or HRMS software, or connect with Trackolab.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; product?: string }>;
}) {
  const { type, product } = await searchParams;
  const { settings } = await getSiteShellData();

  const defaultSource: LeadFormSource =
    type === "demo"
      ? "Book a Demo"
      : type === "quote"
      ? "Get a Quote"
      : product === "crm"
      ? "CRM Enquiry"
      : product === "hrms"
      ? "HRMS Enquiry"
      : "Contact Form";

  const heading =
    defaultSource === "Book a Demo"
      ? "Book a Live Product Demo"
      : defaultSource === "Get a Quote"
      ? "Request a Custom Quote"
      : "Let’s Build Something Great Together";

  return (
    <div className="bg-slate-50 py-16 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-block rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
              Contact Trackolab
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
              {heading}
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Share your requirements with our team. Every submission flows straight into our CRM for a fast, structured response.
            </p>

            <div className="mt-8 space-y-5">
              {[
                { icon: Phone, label: "Phone", value: settings?.general?.phone || "+91 98765 43210" },
                { icon: Mail, label: "Email", value: settings?.general?.email || "hello@trackolab.com" },
                { icon: MapPin, label: "Office", value: settings?.general?.address || "Bengaluru, Karnataka, India" },
                { icon: Clock, label: "Business Hours", value: "Mon – Sat, 9:30 AM – 6:30 PM IST" },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-orange-500 shadow-xs">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {item.label}
                    </div>
                    <div className="text-sm font-semibold text-slate-900">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <LeadForm
              defaultSource={defaultSource}
              defaultProduct={product === "crm" ? "CRM Software" : product === "hrms" ? "HRMS Software" : ""}
              title={heading}
              subtitle="Fill out the form below and we will get back to you within 1 business day."
            />
          </div>
        </div>
      </div>
    </div>
  );
}
