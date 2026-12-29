import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { getBlogPostBySlug } from "@/server/queries/publicData";
import { formatDate } from "@/client/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getBlogPostBySlug(slug);
  if (!data) return { title: "Article" };
  const p = data.post as any;
  return {
    title: p.seo?.title || p.title,
    description: p.seo?.description || p.excerpt,
    alternates: p.seo?.canonicalUrl ? { canonical: p.seo.canonicalUrl } : undefined,
    robots: p.seo?.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: p.seo?.title || p.title,
      description: p.seo?.description || p.excerpt,
      type: "article",
      images: p.seo?.ogImage || p.featuredImage ? [p.seo?.ogImage || p.featuredImage] : [],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getBlogPostBySlug(slug);
  if (!data) notFound();

  const post = data.post as any;
  const related = data.related as any[];
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://trackolab.com";

  // Valid Article + Breadcrumb JSON-LD Schema
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt || post.createdAt,
    author: { "@type": "Person", name: post.author?.name || "Trackolab Editorial" },
    publisher: { "@type": "Organization", name: "Trackolab" },
    mainEntityOfPage: `${baseUrl}/blog/${post.slug}`,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${baseUrl}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${baseUrl}/blog/${post.slug}` },
    ],
  };

  return (
    <article className="bg-white py-14 sm:py-10 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-orange-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Blog
        </Link>

        <header className="mt-6">
          <span className="inline-block rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600">
            {post.category?.name || "Insights"}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-tight">
            {post.title}
          </h1>
          <p className="mt-4 text-lg text-slate-600">{post.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-5 border-y border-slate-100 py-4 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4 text-orange-500" />
              {post.author?.name || "Trackolab Editorial"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-orange-500" />
              {formatDate(post.publishedAt || post.createdAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-orange-500" />
              {post.readingTime || 5} min read
            </span>
          </div>
        </header>

        {post.featuredImage && (
          <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 aspect-video bg-slate-100">
            <img
              src={post.featuredImage}
              alt={post.featuredImageAlt || post.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div
          className="mt-10 space-y-5 text-base leading-relaxed text-slate-700 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-slate-900 [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-orange-600 [&_a]:underline [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-sm"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {Array.isArray(post.tags) && post.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2 border-t border-slate-100 pt-6">
            {post.tags.map((tag: string) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <section className="mt-16 border-t border-slate-200 pt-12">
            <h2 className="text-2xl font-extrabold text-slate-900">Related Articles</h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r._id}
                  href={`/blog/${r.slug}`}
                  className="rounded-2xl border border-slate-200 p-5 hover:border-orange-300"
                >
                  <p className="text-xs font-semibold text-orange-600">
                    {r.category?.name || "Insights"}
                  </p>
                  <h3 className="mt-1 text-sm font-bold text-slate-900">{r.title}</h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
