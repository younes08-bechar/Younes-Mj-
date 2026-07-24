import Link from "next/link";

export default function ContactPage() {
  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <section className="section-card px-6 py-10 md:px-10">
        <h1 className="section-title">تواصل معنا</h1>
        <p className="mt-4 section-copy">صفحة تواصل احترافية وسريعة موجهة للأسر والمعلمين والمراكز الراغبة في الاستفادة من المنصة أو اقتراح تطويرات تعليمية جديدة.</p>
      </section>
      <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="section-card p-6 md:p-8"><h2 className="text-2xl font-extrabold text-slate-950">بيانات التواصل</h2><div className="mt-5 space-y-4 text-sm leading-8 text-slate-700"><p>الأستاذ م. يونس — أستاذ التعليم المتخصص للأطفال ذوي الإعاقة الذهنية</p><p>ولاية بشار – الجزائر</p><p>المشروع تعليمي خيري مجاني لخدمة الأطفال وأسرهم ابتغاء وجه الله.</p><a href="https://wa.me/213698854466" target="_blank" rel="noreferrer" className="inline-flex rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-white">راسلنا عبر واتساب 0698854466</a></div></div>
        <div className="section-card p-6 md:p-8"><h2 className="text-2xl font-extrabold text-slate-950">كيف يمكننا المساعدة؟</h2><div className="mt-5 grid gap-3 text-sm leading-7 text-slate-700"><div className="rounded-[22px] bg-slate-50 p-4">ترشيح أنشطة مناسبة حسب العمر والمجال</div><div className="rounded-[22px] bg-slate-50 p-4">اقتراحات تطوير للمحتوى أو المطبوعات</div><div className="rounded-[22px] bg-slate-50 p-4">شراكات خيرية مع المدارس والمراكز</div><div className="rounded-[22px] bg-slate-50 p-4">دعم الأسرة في اختيار البداية الصحيحة من المنصة</div></div><Link href="/search" className="mt-6 inline-flex rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-900">ابدأ من صفحة البحث</Link></div>
      </section>
    </div>
  );
}
