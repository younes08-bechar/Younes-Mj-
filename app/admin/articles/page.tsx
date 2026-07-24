import { ArticlesManager } from "@/components/admin/articles-manager";

export const metadata = { title: "إدارة المقالات" };

export default function AdminArticlesPage() {
  return (
    <div className="container-shell py-8 md:py-10">
      <h1 className="section-title">إدارة المقالات</h1>
      <p className="mt-2 section-copy !text-sm">
        كل مقال يُفهرَس تلقائيًا (embedding) ليتمكن المساعد الذكي من اقتراحه كمقال ذي صلة بعد الإجابة.
      </p>
      <div className="mt-8">
        <ArticlesManager />
      </div>
    </div>
  );
}
