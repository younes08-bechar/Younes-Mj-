import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 120;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("technical_cards")
    .select("title, intro")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  const cardData = data as { title: string; intro: string } | null;
  return { title: cardData?.title ?? "بطاقة تقنية", description: cardData?.intro };
}

export default async function TechnicalCardDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("technical_cards")
    .select("title, category, intro, sections")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  const card = data as any;
  if (!card) notFound();

  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <div className="no-print flex justify-end">
        <PrintButton />
      </div>
      <section className="print-sheet">
        <span className="chip">{card.category}</span>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-950 md:text-4xl">{card.title}</h1>
        <p className="mt-4 text-base leading-8 text-slate-600">{card.intro}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {(card.sections as { heading: string; items: string[] }[]).map((section) => (
            <div key={section.heading} className="rounded-[26px] border border-slate-200 bg-slate-50 p-5">
              <h2 className="text-xl font-extrabold text-slate-950">{section.heading}</h2>
              <ul className="mt-4 space-y-2 text-sm leading-8 text-slate-700">
                {section.items.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}