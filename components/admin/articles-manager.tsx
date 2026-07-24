"use client";

import { useEffect, useState } from "react";
import { ARTICLE_CATEGORIES, articleCategoryLabel } from "@/lib/articles/categories";

type Article = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  cover_emoji: string;
  published: boolean;
  created_at: string;
};

const EMPTY_FORM = { title: "", excerpt: "", body: "", category: "parents", coverEmoji: "📘", published: true };

export function ArticlesManager() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/articles");
    if (res.ok) {
      const { articles } = await res.json();
      setArticles(articles ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function startEdit(id: string) {
    setError(null);
    const res = await fetch(`/api/admin/articles/${id}`);
    if (!res.ok) {
      setError("تعذّر تحميل المقال للتعديل.");
      return;
    }
    const { article } = await res.json();
    setEditingId(id);
    setForm({
      title: article.title,
      excerpt: article.excerpt,
      body: article.body,
      category: article.category,
      coverEmoji: article.cover_emoji,
      published: article.published,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(editingId ? `/api/admin/articles/${editingId}` : "/api/admin/articles", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "فشلت العملية.");
      await load();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشلت العملية.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("حذف هذا المقال نهائيًا؟")) return;
    const res = await fetch(`/api/admin/articles/${id}`, { method: "DELETE" });
    if (res.ok) setArticles((prev) => prev.filter((a) => a.id !== id));
  }

  async function togglePublished(article: Article) {
    const res = await fetch(`/api/admin/articles/${article.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !article.published }),
    });
    if (res.ok) {
      setArticles((prev) =>
        prev.map((a) => (a.id === article.id ? { ...a, published: !a.published } : a))
      );
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
      <div className="section-card p-6">
        <h2 className="text-lg font-extrabold text-slate-900">
          {editingId ? "تعديل المقال" : "مقال جديد"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">العنوان</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
            />
          </div>

          <div className="grid grid-cols-[1fr_auto] gap-3">
            <div>
              <label className="mb-1 block text-sm font-bold text-slate-700">التصنيف</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
              >
                {ARTICLE_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-slate-700">أيقونة</label>
              <input
                value={form.coverEmoji}
                onChange={(e) => setForm({ ...form, coverEmoji: e.target.value })}
                className="w-16 rounded-2xl border border-slate-200 px-3 py-2.5 text-center text-lg outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">مقتطف قصير</label>
            <textarea
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              required
              rows={2}
              className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">المحتوى الكامل</label>
            <textarea
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              required
              rows={10}
              className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            منشور (مرئي للزوار)
          </label>

          {error && (
            <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">{error}</p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? "جارٍ الحفظ..." : editingId ? "حفظ التعديلات" : "نشر المقال"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600"
              >
                إلغاء
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="section-card p-6">
        <h2 className="text-lg font-extrabold text-slate-900">المقالات ({articles.length})</h2>
        {loading ? (
          <p className="mt-4 text-sm text-slate-400">جاري التحميل...</p>
        ) : articles.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">لا توجد مقالات بعد.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {articles.map((a) => (
              <div key={a.id} className="rounded-2xl border border-slate-100 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
                      {a.cover_emoji} {a.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{articleCategoryLabel(a.category)}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                      a.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {a.published ? "منشور" : "مسودة"}
                  </span>
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <button
                    onClick={() => togglePublished(a)}
                    className="rounded-full px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
                  >
                    {a.published ? "إخفاء" : "نشر"}
                  </button>
                  <button
                    onClick={() => startEdit(a.id)}
                    className="rounded-full px-3 py-1.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50"
                  >
                    تعديل
                  </button>
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="rounded-full px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
