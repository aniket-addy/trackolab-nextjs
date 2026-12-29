import React from "react";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";
import { getBlogListing } from "@/server/queries/publicData";
import { formatDate } from "@/client/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Blog & Insights",
  description: "Guides on CRM automation, HRMS, Next.js software engineering, SEO, Google Ads, and Meta Ads.",
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const { posts, categories } = await getBlogListing(category, q);

  return (
    <div className="bg-white">
      <section className="border-b border-slate-100 bg-gradient-to-br from-orange-50 via-white to-white py-10 sm:py-12">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
            Trackolab Blog
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Insights on Software & Digital Growth
          </h1>
          <form action="/blog" method="GET" className="mx-auto mt-8 flex max-w-lg gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                name="q"
                defaultValue={q || ""}
                placeholder="Search articles..."
                className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2 mb-10">
            <Link
              href="/blog"
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                !category
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-orange-50 hover:text-orange-600"
              }`}
            >
              All Articles
            </Link>
            {(categories as any[]).map((cat) => (
              <Link
                key={cat._id}
                href={`/blog?category=${cat.slug}`}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  category === cat.slug
                    ? "bg-orange-500 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-orange-50 hover:text-orange-600"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          {(posts as any[]).length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 p-12 text-center text-slate-600">
              No articles found. Try clearing your filter or publish posts in Admin → Blog.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {(posts as any[]).map((post) => (
                <Link
                  key={post._id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-orange-300 hover:shadow-lg"
                >
                  <div>
                    {post.featuredImage && (
                      <div className="mb-4 overflow-hidden rounded-2xl aspect-video bg-slate-100">
                        <img
                          src={post.featuredImage}
                          alt={post.featuredImageAlt || post.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs font-semibold text-orange-600">
                      <span>{post.category?.name || "Insights"}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-500">{post.readingTime || 5} min read</span>
                    </div>
                    <h2 className="mt-2 text-xl font-bold text-slate-900 group-hover:text-orange-600">
                      {post.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 line-clamp-3">{post.excerpt}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-slate-900 group-hover:text-orange-600">
                      Read <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
