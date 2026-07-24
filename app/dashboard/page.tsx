import Link from "next/link";
import { childProfiles, progressByDomain, stats } from "@/lib/content";

export default function DashboardPage() {
  const profile = childProfiles[0];
  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <section className="section-card px-6 py-10 md:px-10">
        <h1 className="section-title">لوحة المتابعة</h1>
        <p className="mt-4 section-copy">نظرة احترافية سريعة على التقدم العام، الإنجاز حسب المجال، الشارات، ونسبة إكمال الأنشطة.</p>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{stats.map((item) => <div key={item.label} className="grid-stat"><p className="text-3xl font-extrabold">{item.value}</p><p className="mt-2 text-sm text-slate-500">{item.label}</p></div>)}</section>
      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="section-card p-6"><p className="text-sm font-bold text-slate-500">ملف متابع</p><h2 className="mt-2 text-3xl font-extrabold text-slate-950">{profile.name}</h2><p className="mt-3 text-sm leading-7 text-slate-600">العمر: {profile.age} • التشخيص: {profile.diagnosis} • المستوى: {profile.skillLevel}</p><div className="mt-5 h-4 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-indigo-500" style={{ width: `${profile.progress}%` }} /></div><p className="mt-3 text-sm font-bold text-slate-700">نسبة الإنجاز الكلية: {profile.progress}%</p><div className="mt-5 flex flex-wrap gap-2">{profile.achievements.map((item) => <span key={item} className="chip">⭐ {item}</span>)}</div><Link href={`/profiles/${profile.id}`} className="mt-6 inline-flex rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white">فتح الملف</Link></div>
        <div className="section-card p-6"><h2 className="text-2xl font-extrabold text-slate-950">التقدم حسب المجال</h2><div className="mt-6 space-y-4">{progressByDomain.map((item) => <div key={item.slug}><div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-700"><span>{item.title}</span><span>{item.value}%</span></div><div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${item.value}%`, backgroundColor: item.color }} /></div></div>)}</div></div>
      </section>
    </div>
  );
}
