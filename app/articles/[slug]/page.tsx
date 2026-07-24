import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { articleCategoryLabel } from "@/lib/articles/categories";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("articles")
    .select("title, excerpt")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  const articleData = data as { title: string; excerpt: string } | null;

  return { title: articleData?.title ?? "مقال", description: articleData?.excerpt };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("articles")
    .select("id, title, excerpt, body, category, cover_emoji, created_at")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  const article = data as any;
  if (!article) notFound();

  return (
    <div className="container-shell max-w-3xl py-8 md:py-10">
      <Link href="/articles" className="text-sm font-bold text-indigo-600 hover:underline">
        ← كل المقالات
      </Link>

      <div className="section-card mt-4 p-8">
        <span className="text-4xl">{article.cover_emoji}</span>
        <p className="mt-3 text-xs font-bold text-indigo-600">{articleCategoryLabel(article.category)}</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">{article.title}</h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">{article.excerpt}</p>

        <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-slate-700">
          {article.body}
        </div>
      </div>

      <div className="mt-6 rounded-3xl bg-indigo-50 p-6 text-center">
        <p className="text-sm font-semibold text-indigo-900">لديك سؤال حول هذا الموضوع؟</p>
        <Link
          href="/assistant"
          className="mt-3 inline-block rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500"
        >
          اسأل مساعد يونس الذكي 🤖
        </Link>
      </div>
    </div>
  );
}