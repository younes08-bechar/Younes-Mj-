import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivityIllustration } from "@/components/activity-illustration";
import { PrintButton } from "@/components/print-button";
import { createClient } from "@/lib/supabase/server";
import { toActivityView } from "@/lib/activities/map";

export const revalidate = 120;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("activities")
    .select("title, summary")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  const activityData = data as { title: string; summary: string } | null;
  return { title: activityData?.title ?? "نشاط", description: activityData?.summary };
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-[26px] border border-slate-200 bg-slate-50 p-5">
      <h3 className="mb-3 text-lg font-extrabold text-slate-950">{title}</h3>
      <ul className="space-y-2 text-sm leading-8 text-slate-700">
        {items.map((item) => (
          <li key={item}>• {item}</li>
        ))}
      </ul>
    </div>
  );
}

export default async function ActivityDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: row } = await supabase
    .from("activities")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (!row) notFound();
  const activity = toActivityView(row);

  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <section className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link href={`/domains/${activity.domainSlug}`} className="rounded-full bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow-sm">
          العودة إلى المجال
        </Link>
        <PrintButton />
      </section>

      <section className="print-sheet">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <ActivityIllustration color={activity.domainColor} title={activity.title} hint={activity.visualHint} />
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full px-4 py-2 text-sm font-bold text-white" style={{ backgroundColor: activity.domainColor }}>
                {activity.domainTitle}
              </span>
              <span className="chip">{activity.targetAge}</span>
              <span className="chip">{activity.difficulty}</span>
              <span className="chip">{activity.duration}</span>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-950 md:text-4xl">{activity.title}</h1>
              <p className="mt-4 text-base leading-8 text-slate-600">{activity.summary}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <ListBlock title="الهدف العام" items={[activity.generalObjective]} />
              <ListBlock title="الهدف الإجرائي" items={[activity.proceduralObjective]} />
            </div>
            <ListBlock title="المواد المطلوبة" items={activity.requiredMaterials} />
            <ListBlock title="التحضير" items={activity.preparation} />
          </div>
        </div>

        <div className="mt-8 grid gap-4 xl:grid-cols-3">
          <ListBlock title="1. مرحلة التمهيد" items={activity.warmup} />
          <ListBlock title="2. مرحلة التطبيق" items={activity.application} />
          <ListBlock title="3. مرحلة التثبيت" items={activity.reinforcement} />
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <ListBlock title="التقويم" items={activity.evaluation} />
          <ListBlock title="النتائج المتوقعة" items={activity.expectedOutcomes} />
          <ListBlock title="أساليب التعزيز" items={activity.reinforcementTechniques} />
          <ListBlock title="الأخطاء الشائعة" items={activity.commonMistakes} />
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ListBlock title="توصيات للأسرة" items={activity.parentRecommendations} />
          <ListBlock title="توصيات للمعلم" items={activity.teacherRecommendations} />
          <ListBlock title="السلامة والتكييف" items={[...activity.safetyNotes, ...activity.adaptations]} />
        </div>
      </section>
    </div>
  );
}