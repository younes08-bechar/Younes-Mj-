import Link from "next/link";
import { domains } from "@/lib/content";

export default function DomainsPage() {
  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <section className="section-card px-6 py-10 md:px-10">
        <h1 className="section-title">المجالات التعليمية</h1>
        <p className="mt-4 section-copy">11 مجالاً متخصصاً، لكل مجال لون تعليمي وهوية واضحة و10 أنشطة مصممة وفق منهج سوقان.</p>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {domains.map((domain) => (
          <Link key={domain.slug} href={`/domains/${domain.slug}`} className="section-card p-6 transition hover:-translate-y-1 hover:shadow-lg">
            <div className="mb-4 h-3 w-24 rounded-full" style={{ backgroundColor: domain.color }} />
            <h2 className="text-2xl font-bold text-slate-950">{domain.title}</h2>
            <p className="mt-3 text-sm leading-8 text-slate-600">{domain.shortDescription}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {domain.goals.map((goal) => <span key={goal} className="chip">{goal}</span>)}
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
