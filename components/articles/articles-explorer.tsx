"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ARTICLE_CATEGORIES, articleCategoryLabel } from "@/lib/articles/categories";

type ArticleSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  cover_emoji: string;
  created_at: string;
};

export function ArticlesExplorer() {
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("");

  useEffect(() => {
    const handle = setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (category) params.set("category", category);

      fetch(`/api/articles?${params.toString()}`)
        .then((res) => res.json())
        .then((data) => setArticles(data.articles ?? []))
        .finally(() => setLoading(false));
    }, 300);

    return () => clearTimeout(handle);
  }, [query, category]);

  const emptyState = useMemo(() => !loading && articles.length === 0, [loading, articles]);

  return (
    <div>
      <div className="section-card p-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث في المقالات..."
          className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => setCategory("")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              category === "" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
            }`}
          >
            الكل
          </button>
          {ARTICLE_CATEGORIES.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                category === c.value ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="section-card h-40 animate-pulse bg-slate-50" />
          ))}

        {!loading &&
          articles.map((a) => (
            <Link key={a.id} href={`/articles/${encodeURIComponent(a.slug)}`} className="section-card block p-6 transition hover:shadow-lg">
              <span className="text-3xl">{a.cover_emoji}</span>
              <p className="mt-3 text-xs font-bold text-indigo-600">{articleCategoryLabel(a.category)}</p>
              <h3 className="mt-1 line-clamp-2 text-lg font-extrabold text-slate-900">{a.title}</h3>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{a.excerpt}</p>
            </Link>
          ))}
      </div>

      {emptyState && (
        <p className="mt-10 text-center text-sm text-slate-400">لا توجد مقالات مطابقة لبحثك.</p>
      )}
    </div>
  );
}
