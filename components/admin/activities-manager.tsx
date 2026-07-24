"use client";

import { useEffect, useState } from "react";
import { domains } from "@/lib/content";
import { arrayToLines } from "@/lib/utils/list-field";

type ActivitySummary = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  domain_slug: string;
  domain_title: string;
  domain_color: string;
  target_age: string;
  difficulty: string;
  published: boolean;
};

const LIST_FIELD_DEFS: { key: string; label: string }[] = [
  { key: "requiredMaterials", label: "المواد المطلوبة" },
  { key: "preparation", label: "التحضير" },
  { key: "warmup", label: "مرحلة التمهيد" },
  { key: "application", label: "مرحلة التطبيق" },
  { key: "reinforcement", label: "مرحلة التثبيت" },
  { key: "evaluation", label: "التقويم" },
  { key: "expectedOutcomes", label: "النتائج المتوقعة" },
  { key: "reinforcementTechniques", label: "أساليب التعزيز" },
  { key: "commonMistakes", label: "الأخطاء الشائعة" },
  { key: "parentRecommendations", label: "توصيات للأسرة" },
  { key: "teacherRecommendations", label: "توصيات للمعلم" },
  { key: "safetyNotes", label: "ملاحظات السلامة" },
  { key: "adaptations", label: "التكييفات" },
  { key: "keywords", label: "كلمات مفتاحية للبحث" },
];

const EMPTY_FORM: Record<string, string> = {
  title: "",
  summary: "",
  domainSlug: domains[0]?.slug ?? "",
  domainTitle: domains[0]?.title ?? "",
  domainColor: domains[0]?.color ?? "#7C9CF5",
  generalObjective: "",
  proceduralObjective: "",
  targetAge: "",
  difficulty: "",
  duration: "",
  visualHint: "",
  ...Object.fromEntries(LIST_FIELD_DEFS.map((f) => [f.key, ""])),
};

export function ActivitiesManager() {
  const [activities, setActivities] = useState<ActivitySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Record<string, string>>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAllFields, setShowAllFields] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/activities");
    if (res.ok) {
      const { activities } = await res.json();
      setActivities(activities ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function updateField(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function onDomainChange(slug: string) {
    const domain = domains.find((d) => d.slug === slug);
    setForm((prev) => ({
      ...prev,
      domainSlug: slug,
      domainTitle: domain?.title ?? prev.domainTitle,
      domainColor: domain?.color ?? prev.domainColor,
    }));
  }

  async function startEdit(id: string) {
    setError(null);
    const res = await fetch(`/api/admin/activities/${id}`);
    if (!res.ok) {
      setError("تعذّر تحميل النشاط للتعديل.");
      return;
    }
    const { activity } = await res.json();
    setEditingId(id);
    setForm({
      title: activity.title,
      summary: activity.summary,
      domainSlug: activity.domain_slug,
      domainTitle: activity.domain_title,
      domainColor: activity.domain_color,
      generalObjective: activity.general_objective,
      proceduralObjective: activity.procedural_objective,
      targetAge: activity.target_age,
      difficulty: activity.difficulty,
      duration: activity.duration,
      visualHint: activity.visual_hint,
      requiredMaterials: arrayToLines(activity.required_materials),
      preparation: arrayToLines(activity.preparation),
      warmup: arrayToLines(activity.warmup),
      application: arrayToLines(activity.application),
      reinforcement: arrayToLines(activity.reinforcement),
      evaluation: arrayToLines(activity.evaluation),
      expectedOutcomes: arrayToLines(activity.expected_outcomes),
      reinforcementTechniques: arrayToLines(activity.reinforcement_techniques),
      commonMistakes: arrayToLines(activity.common_mistakes),
      parentRecommendations: arrayToLines(activity.parent_recommendations),
      teacherRecommendations: arrayToLines(activity.teacher_recommendations),
      safetyNotes: arrayToLines(activity.safety_notes),
      adaptations: arrayToLines(activity.adaptations),
      keywords: arrayToLines(activity.keywords),
    });
    setShowAllFields(true);
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowAllFields(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(editingId ? `/api/admin/activities/${editingId}` : "/api/admin/activities", {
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
    if (!confirm("حذف هذا النشاط نهائيًا؟")) return;
    const res = await fetch(`/api/admin/activities/${id}`, { method: "DELETE" });
    if (res.ok) setActivities((prev) => prev.filter((a) => a.id !== id));
  }

  async function togglePublished(activity: ActivitySummary) {
    const res = await fetch(`/api/admin/activities/${activity.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !activity.published }),
    });
    if (res.ok) {
      setActivities((prev) =>
        prev.map((a) => (a.id === activity.id ? { ...a, published: !a.published } : a))
      );
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div className="section-card p-6">
        <h2 className="text-lg font-extrabold text-slate-900">{editingId ? "تعديل النشاط" : "نشاط جديد"}</h2>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">العنوان</label>
            <input
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              required
              className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">الملخص</label>
            <textarea
              value={form.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              required
              rows={2}
              className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">المجال</label>
            <select
              value={form.domainSlug}
              onChange={(e) => onDomainChange(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
            >
              {domains.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-sm font-bold text-slate-700">الفئة العمرية</label>
              <input
                value={form.targetAge}
                onChange={(e) => updateField("targetAge", e.target.value)}
                placeholder="مثال: 4-8 سنوات"
                className="w-full rounded-2xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-slate-700">الصعوبة</label>
              <input
                value={form.difficulty}
                onChange={(e) => updateField("difficulty", e.target.value)}
                placeholder="سهل / متوسط"
                className="w-full rounded-2xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-slate-700">المدة</label>
              <input
                value={form.duration}
                onChange={(e) => updateField("duration", e.target.value)}
                placeholder="15-20 دقيقة"
                className="w-full rounded-2xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-bold text-slate-700">الهدف العام</label>
              <textarea
                value={form.generalObjective}
                onChange={(e) => updateField("generalObjective", e.target.value)}
                rows={2}
                className="w-full rounded-2xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-slate-700">الهدف الإجرائي</label>
              <textarea
                value={form.proceduralObjective}
                onChange={(e) => updateField("proceduralObjective", e.target.value)}
                rows={2}
                className="w-full rounded-2xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAllFields((v) => !v)}
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            {showAllFields ? "إخفاء الحقول التفصيلية" : "عرض كل الحقول التفصيلية (المواد، المراحل، التوصيات...)"}
          </button>

          {showAllFields && (
            <div className="space-y-4 rounded-2xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">سطر واحد لكل عنصر في القائمة.</p>
              {LIST_FIELD_DEFS.map((f) => (
                <div key={f.key}>
                  <label className="mb-1 block text-sm font-bold text-slate-700">{f.label}</label>
                  <textarea
                    value={form[f.key]}
                    onChange={(e) => updateField(f.key, e.target.value)}
                    rows={3}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                  />
                </div>
              ))}
            </div>
          )}

          {error && (
            <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">{error}</p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? "جارٍ الحفظ..." : editingId ? "حفظ التعديلات" : "نشر النشاط"}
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
        <h2 className="text-lg font-extrabold text-slate-900">الأنشطة ({activities.length})</h2>
        {loading ? (
          <p className="mt-4 text-sm text-slate-400">جاري التحميل...</p>
        ) : activities.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">لا توجد أنشطة بعد.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {activities.map((a) => (
              <div key={a.id} className="rounded-2xl border border-slate-100 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{a.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      <span
                        className="ml-1 inline-block rounded-full px-2 py-0.5 text-white"
                        style={{ backgroundColor: a.domain_color }}
                      >
                        {a.domain_title}
                      </span>{" "}
                      {a.target_age} · {a.difficulty}
                    </p>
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
