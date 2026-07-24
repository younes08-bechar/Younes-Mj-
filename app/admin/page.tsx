import Link from "next/link";

export const metadata = { title: "لوحة الإدارة" };

const cards = [
  {
    href: "/admin/knowledge",
    title: "قاعدة المعرفة",
    desc: "رفع وإدارة الوثائق التي يعتمد عليها المساعد الذكي (RAG).",
    icon: "📚",
  },
  {
    href: "/admin/articles",
    title: "المقالات",
    desc: "إنشاء وتعديل ونشر المقالات والموارد التعليمية للزوار.",
    icon: "📝",
  },
  {
    href: "/admin/activities",
    title: "الأنشطة التربوية",
    desc: "إدارة بطاقات الأنشطة الكاملة: الأهداف، المراحل، التقويم، والتوصيات.",
    icon: "🎯",
  },
  {
    href: "/admin/technical-cards",
    title: "البطاقات التقنية",
    desc: "قوالب ومطبوعات قابلة للطباعة للأسرة والمعلم.",
    icon: "🗂️",
  },
];

export default function AdminHomePage() {
  return (
    <div className="container-shell py-8 md:py-10">
      <h1 className="section-title">لوحة الإدارة</h1>
      <p className="mt-2 section-copy !text-sm">إدارة محتوى وإعدادات منصة يونس.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="section-card block p-6 transition hover:shadow-lg">
            <span className="text-3xl">{c.icon}</span>
            <h2 className="mt-4 text-lg font-extrabold text-slate-900">{c.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{c.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
