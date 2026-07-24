import Link from "next/link";
import { childProfiles } from "@/lib/content";

export default function ProfilesPage() {
  return (
    <div className="container-shell space-y-8 py-8 md:py-10">
      <section className="section-card px-6 py-10 md:px-10">
        <h1 className="section-title">ملفات الأطفال</h1>
        <p className="mt-4 section-copy">بطاقات متابعة منظمة تحتوي على الاسم، العمر، التشخيص، المستوى، التقدم، الإنجازات، الملاحظات، والأنشطة المكتملة.</p>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {childProfiles.map((profile) => (
          <Link key={profile.id} href={`/profiles/${profile.id}`} className="section-card p-6 transition hover:-translate-y-1 hover:shadow-lg">
            <p className="text-sm font-bold text-slate-500">{profile.diagnosis}</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-950">{profile.name}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">العمر: {profile.age} • الجنس: {profile.gender}</p>
            <p className="mt-2 text-sm leading-7 text-slate-600">المستوى: {profile.skillLevel}</p>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-emerald-400" style={{ width: `${profile.progress}%` }} /></div>
            <p className="mt-3 text-sm font-bold text-slate-700">{profile.progress}% إنجاز</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
