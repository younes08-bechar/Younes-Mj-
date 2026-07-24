import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 120;

export default async function TechnicalCardsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("technical_cards")
    .select("slug, title, category, intro")
    .eq("published", true)
    .order("created_at", { ascending: false });

  const cards = data as any[] | null;

  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <section className="section-card px-6 py-10 md:px-10">
        <h1 className="section-title">البطاقات التقنية والمطبوعات</h1>
        <p className="mt-4 section-copy">
          مكتبة قابلة للطباعة تضم قوالب وبطاقات تقنية للأسرة والمعلم، جاهزة للاستخدام مباشرة.
        </p>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(cards ?? []).map((item) => (
          <Link
            key={item.slug}
            href={`/printables/${encodeURIComponent(item.slug)}`}
            className="section-card p-6 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <span className="chip">{item.category}</span>
            <h2 className="mt-4 text-2xl font-extrabold text-slate-950">{item.title}</h2>
            <p className="mt-3 text-sm leading-8 text-slate-600">{item.intro}</p>
          </Link>
        ))}
        {(cards ?? []).length === 0 && (
          <p className="col-span-full text-center text-sm text-slate-400">
            لا توجد بطاقات منشورة بعد.
          </p>
        )}
      </section>
    </div>
  );
}