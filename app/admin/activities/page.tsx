import { ActivitiesManager } from "@/components/admin/activities-manager";

export const metadata = { title: "إدارة الأنشطة" };

export default function AdminActivitiesPage() {
  return (
    <div className="container-shell py-8 md:py-10">
      <h1 className="section-title">إدارة الأنشطة التربوية</h1>
      <p className="mt-2 section-copy !text-sm">
        كل نشاط يُفهرَس تلقائيًا ليتمكن المساعد الذكي من اقتراحه كنشاط ذي صلة بعد الإجابة.
      </p>
      <div className="mt-8">
        <ActivitiesManager />
      </div>
    </div>
  );
}
