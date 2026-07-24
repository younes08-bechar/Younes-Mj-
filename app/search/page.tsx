import { SearchExperience } from "@/components/search-experience";

export default function SearchPage() {
  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <section className="section-card px-6 py-10 md:px-10">
        <h1 className="section-title">البحث المتقدم</h1>
        <p className="mt-4 section-copy">ابحث حسب المجال، المهارة، العمر، المستوى، أو الكلمات المفتاحية للوصول السريع إلى النشاط الأنسب.</p>
      </section>
      <SearchExperience />
    </div>
  );
}
