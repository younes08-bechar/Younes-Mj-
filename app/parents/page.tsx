import Link from "next/link";
import { parentCenter } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";

export default async function ParentsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("technical_cards")
    .select("slug, title, intro")
    .eq("category", "أولياء الأمور")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(6);

  const resources = data as any[] | null;

  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <section className="section-card px-6 py-10 md:px-10">
        <h1 className="section-title">مركز الأسرة</h1>
        <p className="mt-4 section-copy">مسار عملي للأم والأب: برنامج صيفي، جدول أسبوعي، روتين يومي، تعزيز إيجابي، تمارين منزلية، ومطبوعات جاهزة.</p>
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="section-card p-6">
          <h2 className="text-2xl font-extrabold text-slate-950">البرنامج الصيفي</h2>
          <ul className="mt-4 space-y-3 text-sm leading-8 text-slate-700">{parentCenter.summerProgram.map((item) => <li key={item}>• {item}</li>)}</ul>
        </div>
        <div className="section-card p-6">
          <h2 className="text-2xl font-extrabold text-slate-950">الروتين اليومي المقترح</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">{parentCenter.dailyRoutine.map((item) => <div key={item} className="rounded-[22px] bg-slate-50 p-4 text-sm leading-7 text-slate-700">{item}</div>)}</div>
        </div>
      </section>
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="section-card p-6"><h2 className="text-xl font-extrabold">الجدول الأسبوعي</h2><div className="mt-4 space-y-3 text-sm leading-7 text-slate-700">{parentCenter.weeklySchedule.map((item) => <div key={item} className="rounded-[22px] bg-slate-50 p-4">{item}</div>)}</div></div>
        <div className="section-card p-6"><h2 className="text-xl font-extrabold">التعزيز الإيجابي</h2><div className="mt-4 space-y-3 text-sm leading-7 text-slate-700">{parentCenter.positiveReinforcement.map((item) => <div key={item} className="rounded-[22px] bg-slate-50 p-4">{item}</div>)}</div></div>
        <div className="section-card p-6"><h2 className="text-xl font-extrabold">تمارين منزلية</h2><div className="mt-4 space-y-3 text-sm leading-7 text-slate-700">{parentCenter.homeExercises.map((item) => <div key={item} className="rounded-[22px] bg-slate-50 p-4">{item}</div>)}</div></div>
      </section>
      <section className="section-card p-6 md:p-8">
        <h2 className="text-2xl font-extrabold text-slate-950">مقالات تربوية مبسطة</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">{parentCenter.articles.map((item) => <div key={item} className="rounded-[24px] border border-slate-200 p-5 text-sm leading-8 text-slate-700">{item}</div>)}</div>
      </section>
      <section className="section-card p-6 md:p-8">
        <div className="flex items-end justify-between gap-4"><div><h2 className="text-2xl font-extrabold text-slate-950">مطبوعات الأسرة</h2><p className="mt-2 text-sm leading-7 text-slate-600">قوالب سهلة للطباعة والمتابعة المنزلية.</p></div><Link href="/printables" className="rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white">كل المطبوعات</Link></div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">{(resources ?? []).map((item) => <Link key={item.slug} href={`/printables/${item.slug}`} className="rounded-[24px] border border-slate-200 p-5 transition hover:-translate-y-1 hover:shadow-md"><h3 className="text-lg font-bold text-slate-900">{item.title}</h3><p className="mt-2 text-sm leading-7 text-slate-600">{item.intro}</p></Link>)}</div>
      </section>
    </div>
  );
}