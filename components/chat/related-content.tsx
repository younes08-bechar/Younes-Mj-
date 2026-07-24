import Link from "next/link";
import { articleCategoryLabel } from "@/lib/articles/categories";

type RelatedArticle = { slug: string; title: string; excerpt: string; category: string; coverEmoji: string };
type RelatedActivity = { slug: string; title: string; summary: string; domainTitle: string; domainColor: string };
type RelatedTechnicalCard = { slug: string; title: string; intro: string; category: string };

type Props = {
  articles: RelatedArticle[];
  activities: RelatedActivity[];
  technicalCards: RelatedTechnicalCard[];
};

export function RelatedContent({ articles, activities, technicalCards }: Props) {
  const hasAny = articles.length > 0 || activities.length > 0 || technicalCards.length > 0;
  if (!hasAny) return null;

  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      {articles.map((a) => (
        <Link
          key={`article-${a.slug}`}
          href={`/articles/${encodeURIComponent(a.slug)}`}
          className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3 text-right transition hover:bg-indigo-50"
        >
          <p className="text-xs font-bold text-indigo-600">
            {a.coverEmoji} مقال · {articleCategoryLabel(a.category)}
          </p>
          <p className="mt-1 line-clamp-1 text-sm font-bold text-slate-900">{a.title}</p>
        </Link>
      ))}
      {activities.map((a) => (
        <Link
          key={`activity-${a.slug}`}
          href={`/activities/${encodeURIComponent(a.slug)}`}
          className="rounded-2xl border p-3 text-right transition hover:opacity-90"
          style={{ borderColor: `${a.domainColor}40`, backgroundColor: `${a.domainColor}12` }}
        >
          <p className="text-xs font-bold" style={{ color: a.domainColor }}>
            🎯 نشاط · {a.domainTitle}
          </p>
          <p className="mt-1 line-clamp-1 text-sm font-bold text-slate-900">{a.title}</p>
        </Link>
      ))}
      {technicalCards.map((c) => (
        <Link
          key={`card-${c.slug}`}
          href={`/printables/${encodeURIComponent(c.slug)}`}
          className="rounded-2xl border border-amber-100 bg-amber-50/50 p-3 text-right transition hover:bg-amber-50"
        >
          <p className="text-xs font-bold text-amber-700">🗂️ بطاقة تقنية · {c.category}</p>
          <p className="mt-1 line-clamp-1 text-sm font-bold text-slate-900">{c.title}</p>
        </Link>
      ))}
    </div>
  );
}
