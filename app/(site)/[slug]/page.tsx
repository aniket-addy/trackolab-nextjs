import React from "react";
import { notFound } from "next/navigation";
import { getHomepageData, getPublishedPageBySlug } from "@/server/queries/publicData";
import { DynamicSectionRenderer } from "@/components/frontend/DynamicSectionRenderer";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublishedPageBySlug(slug);
  if (!data) return { title: "Page Not Found" };
  const page = data.page as any;
  return {
    title: page.seo?.title || page.title,
    description: page.seo?.description || "",
    robots: page.seo?.noIndex ? { index: false, follow: false } : undefined,
  };
}

export default async function DynamicCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublishedPageBySlug(slug);
  if (!data) notFound();

  const homeContext = await getHomepageData();

  return (
    <DynamicSectionRenderer
      sections={data.sections}
      context={{
        banners: homeContext.banners,
        products: homeContext.products,
        services: homeContext.services,
        industries: homeContext.industries,
        portfolio: homeContext.portfolio,
        caseStudies: homeContext.caseStudies,
        testimonials: homeContext.testimonials,
        faqs: homeContext.faqs,
        blogs: homeContext.blogs,
      }}
    />
  );
}
