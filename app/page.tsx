import Link from "next/link";
import { ActivityIllustration } from "@/components/activity-illustration";
import { LogoMark } from "@/components/logo-mark";
import { domains, faqItems, parentCenter, stats, teacherCenter, testimonials } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("activities")
    .select("slug, title, summary, domain_title, domain_color, target_age, difficulty, duration")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(3);

  const featuredActivities = data as any[] | null;

  return (
    <div className="container-shell space-y-8 py-8 md:space-y-12 md:py-10">
      <section className="section-card overflow-hidden px-6 py-10 md:px-10 md:py-14">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <span className="inline-flex rounded-full bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-700">
              مبادرة خيرية تعليمية مجانية تخدم العالم العربي
            </span>
            <div className="space-y-4">
              <h1 className="text-4xl font-extrabold leading-tight text-slate-950 md:text-6xl">
                منصة يونس لتنمية مهارات الأطفال
              </h1>
              <p className="max-w-3xl text-lg leading-9 text-slate-600 md:text-xl">
                منصة عربية احترافية مصممة خصيصاً للأطفال ذوي الإعاقة الذهنية المتوسطة ومتلازمة داون وتأخر النمو، تجمع بين العمق التربوي، سهولة الاستخدام، والبطاقات الفنية القابلة للطباعة وفق منهج سوقان.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/search" className="rounded-full bg-slate-950 px-6 py-4 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-slate-800">ابدأ الآن</Link>
              <Link href="/activities" className="rounded-full border border-slate-300 bg-white px-6 py-4 text-sm font-bold text-slate-900 transition hover:border-slate-900">تصفح الأنشطة</Link>
              <Link href="/contact" className="rounded-full border border-emerald-300 bg-emerald-50 px-6 py-4 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100">تواصل معنا</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((item) => (
                <div key={item.label} className="grid-stat">
                  <p className="text-3xl font-extrabold text-slate-950">{item.value}</p>
                  <p className="mt-2 text-sm text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
          <ActivityIllustration color="#7C9CF5" title="منصة يونس" hint="speech-book" />
        </div>
      </section>

      <section className="section-card px-6 py-8 md:px-10 md:py-10">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div className="rounded-[28px] bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-6">
            <LogoMark size={82} withText={false} />
            <p className="mt-6 text-sm font-bold text-emerald-700">إعداد وتطوير</p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-950">الأستاذ م. يونس</h2>
            <p className="mt-3 text-base leading-8 text-slate-700">أستاذ التعليم المتخصص للأطفال ذوي الإعاقة الذهنية</p>
            <p className="text-base leading-8 text-slate-700">ولاية بشار – الجزائر</p>
          </div>
          <div className="space-y-4">
            <h2 className="section-title">رسالة تربوية دافئة وقابلة للتطبيق</h2>
            <p className="section-copy">
              هذه المنصة مشروع خيري تعليمي أُنشئ لخدمة الأطفال وأسرهم ومعلميهم ابتغاء وجه الله، بهدف تقديم أنشطة عربية متخصصة واضحة، محترمة، وآمنة، يمكن تنفيذها في البيت أو المدرسة أو مراكز التربية الخاصة.
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[24px] bg-slate-50 p-5"><p className="font-bold text-slate-900">موجّه للأسرة</p><p className="mt-2 text-sm leading-7 text-slate-600">خطوات عملية، تبسيط بصري، وروتين منزلي واضح.</p></div>
              <div className="rounded-[24px] bg-slate-50 p-5"><p className="font-bold text-slate-900">مفيد للمعلم</p><p className="mt-2 text-sm leading-7 text-slate-600">تخطيط، تقويم، ملاحظة، وبطاقات فنية جاهزة للطباعة.</p></div>
              <div className="rounded-[24px] bg-slate-50 p-5"><p className="font-bold text-slate-900">مطمئن للمتخصص</p><p className="mt-2 text-sm leading-7 text-slate-600">هيكل تربوي واضح وتهيئة قابلة للتكييف حسب المستوى.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="section-title">11 مجالاً تربوياً متخصصاً</h2>
            <p className="section-copy">كل مجال يحمل لوناً تعليمياً ثابتاً، و10 أنشطة كاملة، وتجربة بصرية دافئة وسهلة التصفح.</p>
          </div>
          <Link href="/domains" className="no-print rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-sm">عرض جميع المجالات</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {domains.map((domain) => (
            <Link key={domain.slug} href={`/domains/${domain.slug}`} className="section-card p-6 transition hover:-translate-y-1 hover:shadow-lg">
              <div className="mb-4 h-3 w-24 rounded-full" style={{ backgroundColor: domain.color }} />
              <h3 className="text-2xl font-bold text-slate-950">{domain.title}</h3>
              <p className="mt-3 text-sm leading-8 text-slate-600">{domain.shortDescription}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {domain.goals.map((goal) => <span key={goal} className="chip">{goal}</span>)}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div>
          <h2 className="section-title">أنشطة مميزة للانطلاق السريع</h2>
          <p className="section-copy">نماذج مختارة من بطاقة النشاط الفنية المطبوعة وواجهة التنفيذ المباشرة.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(featuredActivities ?? []).map((activity) => (
            <Link key={activity.slug} href={`/activities/${activity.slug}`} className="section-card p-5 transition hover:-translate-y-1 hover:shadow-lg">
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ backgroundColor: activity.domain_color }}>{activity.domain_title}</span>
                <span className="text-xs text-slate-500">{activity.duration}</span>
              </div>
              <h3 className="text-xl font-bold text-slate-950">{activity.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{activity.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2"><span className="chip">{activity.target_age}</span><span className="chip">{activity.difficulty}</span></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="section-card p-6 lg:col-span-2">
          <h2 className="section-title">مركز الأسرة</h2>
          <p className="mt-3 section-copy">برنامج صيفي، جدول أسبوعي، روتين يومي، تعزيز إيجابي، وتمارين منزلية قصيرة.</p>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {parentCenter.summerProgram.map((item) => <div key={item} className="rounded-[22px] bg-slate-50 p-4 text-sm leading-7 text-slate-700">{item}</div>)}
          </div>
          <Link href="/parents" className="mt-6 inline-flex rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white">استكشاف مركز الأسرة</Link>
        </div>
        <div className="section-card p-6">
          <h2 className="text-2xl font-extrabold text-slate-950">مركز المعلم</h2>
          <div className="mt-4 space-y-3 text-sm leading-7 text-slate-700">
            {teacherCenter.strategies.map((item) => <div key={item} className="rounded-[22px] bg-slate-50 p-4">{item}</div>)}
          </div>
          <Link href="/teachers" className="mt-6 inline-flex rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-900">الدخول إلى مركز المعلم</Link>
        </div>
      </section>

      <section className="section-card px-6 py-8 md:px-10">
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="section-title">برنامج صيفي ذكي ومرن</h2>
            <p className="mt-3 section-copy">تم تصميم الروتين الصيفي بحيث يوازن بين التهيئة الحسية، النشاط التعليمي، الاستقلالية، واللعب الهادف دون إنهاك الطفل.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {parentCenter.weeklySchedule.map((item) => <span key={item} className="chip">{item}</span>)}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {parentCenter.dailyRoutine.map((item) => <div key={item} className="rounded-[24px] bg-slate-50 p-5 text-sm leading-7 text-slate-700">{item}</div>)}
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="section-title">شهادات وانطباعات تربوية</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => (
            <div key={item.role + item.text} className="section-card p-6">
              <p className="text-base leading-8 text-slate-700">“{item.text}”</p>
              <p className="mt-4 text-sm font-bold text-slate-500">{item.role}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-card px-6 py-8 md:px-10">
        <h2 className="section-title">الأسئلة الشائعة</h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {faqItems.map((item) => (
            <div key={item.q} className="rounded-[24px] bg-slate-50 p-5">
              <h3 className="text-lg font-bold text-slate-950">{item.q}</h3>
              <p className="mt-2 text-sm leading-8 text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-card bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 px-6 py-8 text-white md:px-10 md:py-10">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <h2 className="text-3xl font-extrabold md:text-4xl">واجهة احترافية اليوم، وبنية مستقبلية للغد</h2>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-300 md:text-lg">المنصة مهيأة للتوسع لاحقاً إلى حسابات مستخدمين، قاعدة بيانات، توليد PDF، شهادات، لوحة إدارة، ومساعد تربوي ذكي دون الحاجة إلى إعادة البناء من الصفر.</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/dashboard" className="rounded-full bg-white px-6 py-4 text-sm font-bold text-slate-950">لوحة المتابعة</Link>
            <Link href="/printables" className="rounded-full border border-white/20 px-6 py-4 text-sm font-bold text-white">المطبوعات</Link>
          </div>
        </div>
      </section>
    </div>
  );
}