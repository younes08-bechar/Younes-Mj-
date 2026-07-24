import { ArticlesExplorer } from "@/components/articles/articles-explorer";

export const metadata = { title: "المقالات والموارد التعليمية" };

export default function ArticlesPage() {
  return (
    <div className="container-shell py-8 md:py-10">
      <h1 className="section-title">المقالات والموارد التعليمية</h1>
      <p className="mt-2 section-copy !text-sm">
        محتوى تربوي موثوق لأولياء الأمور والمعلّمين، منظّم حسب الفئة ليسهل عليك إيجاد ما تحتاجه.
      </p>
      <div className="mt-8">
        <ArticlesExplorer />
      </div>
    </div>
  );
}
