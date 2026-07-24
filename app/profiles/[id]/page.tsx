import Link from "next/link";
import { notFound } from "next/navigation";
import { getProfile, progressByDomain, childProfiles } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";

export function generateStaticParams() {
  return childProfiles.map((profile) => ({ id: profile.id }));
}

export default async function ProfileDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = getProfile(id);
  if (!profile) notFound();

  const supabase = await createClient();
  const { data } = profile.completedActivities.length
    ? await supabase
        .from("activities")
        .select("slug, title, domain_title, domain_color")
        .in("slug", profile.completedActivities)
        .eq("published", true)
    : { data: [] };

  const completed = data as any[] | null;

  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <section className="section-card px-6 py-10 md:px-10">
        <h1 className="section-title">{profile.name}</h1>
        <p className="mt-4 text-base leading-8 text-slate-600">العمر: {profile.age} • الجنس: {profile.gender} • التشخيص: {profile.diagnosis} • المستوى: {profile.skillLevel}</p>
        <div className="mt-5 h-4 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-indigo-500" style={{ width: `${profile.progress}%` }} /></div>
        <p className="mt-3 text-sm font-bold text-slate-700">التقدم الكلي: {profile.progress}%</p>
      </section>
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="section-card p-6"><h2 className="text-xl font-extrabold">الإنجازات</h2><ul className="mt-4 space-y-2 text-sm leading-8 text-slate-700">{profile.achievements.map((item) => <li key={item}>⭐ {item}</li>)}</ul></div>
        <div className="section-card p-6 lg:col-span-2"><h2 className="text-xl font-extrabold">ملاحظات المتابعة</h2><ul className="mt-4 space-y-2 text-sm leading-8 text-slate-700">{profile.notes.map((item) => <li key={item}>• {item}</li>)}</ul></div>
      </section>
      <section className="section-card p-6"><h2 className="text-2xl font-extrabold text-slate-950">التقدم حسب المجال</h2><div className="mt-5 grid gap-4 md:grid-cols-2">{progressByDomain.map((item) => <div key={item.slug}><div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-700"><span>{item.title}</span><span>{item.value}%</span></div><div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${item.value}%`, backgroundColor: item.color }} /></div></div>)}</div></section>
      <section className="section-card p-6"><div className="flex items-end justify-between gap-4"><div><h2 className="text-2xl font-extrabold text-slate-950">الأنشطة المكتملة</h2><p className="mt-2 text-sm leading-7 text-slate-600">روابط مباشرة إلى الأنشطة التي أنجزها الطفل أو تدرب عليها.</p></div><Link href="/activities" className="rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white">كل الأنشطة</Link></div><div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{(completed ?? []).map((activity) => <Link key={activity.slug} href={`/activities/${activity.slug}`} className="rounded-[24px] border border-slate-200 p-5 transition hover:-translate-y-1 hover:shadow-md"><span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ backgroundColor: activity.domain_color }}>{activity.domain_title}</span><h3 className="mt-3 text-lg font-bold text-slate-900">{activity.title}</h3></Link>)}</div></section>
    </div>
  );
}