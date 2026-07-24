"use client";

import { useEffect, useState } from "react";
import { formatSections } from "@/lib/technical-cards/sections";

type CardSummary = {
  id: string;
  slug: string;
  title: string;
  category: string;
  intro: string;
  published: boolean;
};

const CATEGORIES = ["أولياء الأمور", "المعلم"];

const SECTIONS_PLACEHOLDER = `العنوان الأول
- عنصر واحد
- عنصر آخر

العنوان الثاني
- عنصر`;

const EMPTY_FORM = { title: "", category: CATEGORIES[0], intro: "", sectionsText: "", published: true };

export function TechnicalCardsManager() {
  const [cards, setCards] = useState<CardSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/technical-cards");
    if (res.ok) {
      const { cards } = await res.json();
      setCards(cards ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function startEdit(id: string) {
    setError(null);
    const res = await fetch(`/api/admin/technical-cards/${id}`);
    if (!res.ok) {
      setError("تعذّر تحميل البطاقة للتعديل.");
      return;
    }
    const { card } = await res.json();
    setEditingId(id);
    setForm({
      title: card.title,
      category: card.category,
      intro: card.intro,
      sectionsText: formatSections(card.sections),
      published: card.published,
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
      const res = await fetch(
        editingId ? `/api/admin/technical-cards/${editingId}` : "/api/admin/technical-cards",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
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
    if (!confirm("حذف هذه البطاقة نهائيًا؟")) return;
    const res = await fetch(`/api/admin/technical-cards/${id}`, { method: "DELETE" });
    if (res.ok) setCards((prev) => prev.filter((c) => c.id !== id));
  }

  async function togglePublished(card: CardSummary) {
    const res = await fetch(`/api/admin/technical-cards/${card.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !card.published }),
    });
    if (res.ok) {
      setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, published: !c.published } : c)));
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <div className="section-card p-6">
        <h2 className="text-lg font-extrabold text-slate-900">{editingId ? "تعديل البطاقة" : "بطاقة تقنية جديدة"}</h2>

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

          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">الفئة المستهدفة</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">المقدمة</label>
            <textarea
              value={form.intro}
              onChange={(e) => setForm({ ...form, intro: e.target.value })}
              required
              rows={2}
              className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">أقسام البطاقة</label>
            <p className="mb-1 text-xs text-slate-500">
              اكتب عنوان القسم في أول سطر، ثم كل عنصر في سطر يبدأ بـ "- "، واترك سطرًا فارغًا بين الأقسام.
            </p>
            <textarea
              value={form.sectionsText}
              onChange={(e) => setForm({ ...form, sectionsText: e.target.value })}
              required
              rows={10}
              placeholder={SECTIONS_PLACEHOLDER}
              className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 font-mono text-xs leading-6 outline-none focus:border-indigo-400"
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
              {submitting ? "جارٍ الحفظ..." : editingId ? "حفظ التعديلات" : "نشر البطاقة"}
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
        <h2 className="text-lg font-extrabold text-slate-900">البطاقات ({cards.length})</h2>
        {loading ? (
          <p className="mt-4 text-sm text-slate-400">جاري التحميل...</p>
        ) : cards.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">لا توجد بطاقات بعد.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {cards.map((c) => (
              <div key={c.id} className="rounded-2xl border border-slate-100 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{c.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{c.category}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                      c.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {c.published ? "منشور" : "مسودة"}
                  </span>
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <button
                    onClick={() => togglePublished(c)}
                    className="rounded-full px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
                  >
                    {c.published ? "إخفاء" : "نشر"}
                  </button>
                  <button
                    onClick={() => startEdit(c.id)}
                    className="rounded-full px-3 py-1.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50"
                  >
                    تعديل
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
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
