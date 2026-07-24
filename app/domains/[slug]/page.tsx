import Link from "next/link";
import { notFound } from "next/navigation";
import { getDomain } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 120;

export default async function DomainDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const domain = getDomain(slug);
  if (!domain) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("activities")
    .select("slug, title, summary, target_age, difficulty, duration")
    .eq("domain_slug", slug)
    .eq("published", true)
    .order("created_at", { ascending: false });

  const domainActivities = data as any[] | null;

  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <section className="section-card px-6 py-10 md:px-10">
        <div className="mb-5 h-3 w-28 rounded-full" style={{ backgroundColor: domain.color }} />
        <h1 className="section-title">{domain.title}</h1>
        <p className="mt-4 max-w-4xl section-copy">
          {domain.shortDescription} هذه المساحة موجهة حصراً إلى {domain.audienceFocus}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {domain.goals.map((goal) => (
            <span key={goal} className="chip">
              {goal}
            </span>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(domainActivities ?? []).map((activity) => (
          <Link
            key={activity.slug}
            href={`/activities/${encodeURIComponent(activity.slug)}`}
            className="section-card p-5 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="chip">{activity.target_age}</span>
              <span className="text-xs text-slate-500">{activity.duration}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-950">{activity.title}</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">{activity.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip">{activity.difficulty}</span>
              <span className="chip">بطاقة فنية</span>
            </div>
          </Link>
        ))}
        {(domainActivities ?? []).length === 0 && (
          <p className="col-span-full text-center text-sm text-slate-400">
            لا توجد أنشطة منشورة في هذا المجال بعد.
          </p>
        )}
      </section>
    </div>
  );
}