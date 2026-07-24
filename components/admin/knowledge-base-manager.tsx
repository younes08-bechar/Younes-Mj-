"use client";

import { useEffect, useState } from "react";

type Doc = {
  id: string;
  title: string;
  category: string;
  source_type: "upload_pdf" | "upload_docx" | "manual_text";
  original_filename: string | null;
  status: "processing" | "ready" | "error";
  error_message: string | null;
  created_at: string;
};

const CATEGORIES: { value: string; label: string }[] = [
  { value: "intellectual_disability", label: "إعاقة ذهنية" },
  { value: "down_syndrome", label: "متلازمة داون" },
  { value: "autism", label: "اضطراب طيف التوحد" },
  { value: "adhd", label: "فرط الحركة ونقص الانتباه" },
  { value: "learning_disabilities", label: "صعوبات تعلّم" },
  { value: "developmental_delay", label: "تأخر النمو" },
  { value: "speech_language", label: "نطق ولغة" },
  { value: "behavior", label: "إدارة السلوك" },
  { value: "daily_living", label: "مهارات الحياة اليومية" },
  { value: "communication", label: "مهارات التواصل" },
  { value: "activities", label: "أنشطة تربوية" },
  { value: "parent_guidance", label: "إرشاد الأهل" },
  { value: "classroom_strategies", label: "استراتيجيات الصف" },
  { value: "policy", label: "سياسات ولوائح" },
  { value: "other", label: "أخرى" },
];

const STATUS_LABEL: Record<Doc["status"], string> = {
  processing: "قيد المعالجة",
  ready: "جاهز",
  error: "خطأ",
};

const STATUS_STYLE: Record<Doc["status"], string> = {
  processing: "bg-amber-50 text-amber-700",
  ready: "bg-emerald-50 text-emerald-700",
  error: "bg-rose-50 text-rose-700",
};

export function KnowledgeBaseManager() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"file" | "text">("file");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/knowledge");
    if (res.ok) {
      const { documents } = await res.json();
      setDocs(documents ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/knowledge", { method: "POST", body: formData });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "فشل الرفع.");
      await load();
      (document.getElementById("kb-upload-form") as HTMLFormElement)?.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل الرفع.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("حذف هذه الوثيقة نهائيًا من قاعدة المعرفة؟")) return;
    const res = await fetch(`/api/admin/knowledge/${id}`, { method: "DELETE" });
    if (res.ok) setDocs((prev) => prev.filter((d) => d.id !== id));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
      <div className="section-card p-6">
        <h2 className="text-lg font-extrabold text-slate-900">إضافة وثيقة جديدة</h2>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode("file")}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              mode === "file" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
            }`}
          >
            رفع ملف (PDF/DOCX)
          </button>
          <button
            type="button"
            onClick={() => setMode("text")}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              mode === "text" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
            }`}
          >
            نص مباشر
          </button>
        </div>

        <form
          id="kb-upload-form"
          action={handleSubmit}
          className="mt-5 space-y-4"
        >
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">العنوان</label>
            <input
              name="title"
              required
              className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">التصنيف</label>
            <select
              name="category"
              className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {mode === "file" ? (
            <div>
              <label className="mb-1 block text-sm font-bold text-slate-700">الملف</label>
              <input
                name="file"
                type="file"
                accept=".pdf,.docx"
                required={mode === "file"}
                className="w-full rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-sm"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-sm font-bold text-slate-700">المحتوى</label>
              <textarea
                name="content"
                required={mode === "text"}
                rows={8}
                className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
              />
            </div>
          )}

          {error && (
            <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {submitting ? "جاري الفهرسة..." : "إضافة إلى قاعدة المعرفة"}
          </button>
        </form>
      </div>

      <div className="section-card p-6">
        <h2 className="text-lg font-extrabold text-slate-900">الوثائق الحالية ({docs.length})</h2>
        {loading ? (
          <p className="mt-4 text-sm text-slate-400">جاري التحميل...</p>
        ) : docs.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">لا توجد وثائق بعد.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {docs.map((d) => (
              <div key={d.id} className="rounded-2xl border border-slate-100 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{d.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {CATEGORIES.find((c) => c.value === d.category)?.label ?? d.category}
                      {d.original_filename ? ` · ${d.original_filename}` : ""}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[d.status]}`}>
                    {STATUS_LABEL[d.status]}
                  </span>
                </div>
                {d.status === "error" && d.error_message && (
                  <p className="mt-2 text-xs text-rose-600">{d.error_message}</p>
                )}
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => handleDelete(d.id)}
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
