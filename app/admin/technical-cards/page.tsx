import { TechnicalCardsManager } from "@/components/admin/technical-cards-manager";

export const metadata = { title: "إدارة البطاقات التقنية" };

export default function AdminTechnicalCardsPage() {
  return (
    <div className="container-shell py-8 md:py-10">
      <h1 className="section-title">إدارة البطاقات التقنية والمطبوعات</h1>
      <p className="mt-2 section-copy !text-sm">
        قوالب وبطاقات جاهزة للطباعة للأسرة والمعلم، مفهرسة أيضًا للمساعد الذكي.
      </p>
      <div className="mt-8">
        <TechnicalCardsManager />
      </div>
    </div>
  );
}
