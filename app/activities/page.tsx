import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 120;

interface ActivityRow {
  slug: string;
  title: string;
  summary: string;
  domain_title: string;
  domain_color: string;
  target_age: string;
  difficulty: string;
  duration: string;
}

export default async function ActivitiesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("activities")
    .select("slug, title, summary, domain_title, domain_color, target_age, difficulty, duration")
    .eq("published", true)
    .order("created_at", { ascending: false });

  const activities = data as ActivityRow[] | null;

  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <section className="section-card px-6 py-10 md:px-10">
        <h1 className="section-title">بطاقات الأنشطة التربوية</h1>
        <p className="mt-4 section-copy">
          كل نشاط يحتوي على الهدف، المواد، التحضير، مراحل سوقان الثلاث، التقويم، التعزيز، الأخطاء
          الشائعة، ونصائح الأسرة والمعلم.
        </p>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(activities ?? []).map((activity) => (
          <Link
            key={activity.slug}
            href={`/activities/${encodeURIComponent(activity.slug)}`}
            className="section-card p-5 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <span
                className="rounded-full px-3 py-1 text-xs font-bold text-white"
                style={{ backgroundColor: activity.domain_color }}
              >
                {activity.domain_title}
              </span>
              <span className="text-xs text-slate-500">{activity.duration}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-950">{activity.title}</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">{activity.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip">{activity.target_age}</span>
              <span className="chip">{activity.difficulty}</span>
            </div>
          </Link>
        ))}
        {(activities ?? []).length === 0 && (
          <p className="col-span-full text-center text-sm text-slate-400">
            لا توجد أنشطة منشورة بعد.
          </p>
        )}
      </section>
    </div>
  );
}