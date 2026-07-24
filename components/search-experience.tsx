"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { domains } from "@/lib/content";

type ActivityResult = {
  slug: string;
  title: string;
  summary: string;
  domain_slug: string;
  domain_title: string;
  domain_color: string;
  target_age: string;
  difficulty: string;
  duration: string;
};

export function SearchExperience() {
  const [keyword, setKeyword] = useState("");
  const [domain, setDomain] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [age, setAge] = useState("all");
  const [results, setResults] = useState<ActivityResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handle = setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams();
      if (keyword.trim()) params.set("q", keyword.trim());
      if (domain !== "all") params.set("domain", domain);
      if (difficulty !== "all") params.set("difficulty", difficulty);
      if (age !== "all") params.set("age", age);

      fetch(`/api/activities?${params.toString()}`)
        .then((res) => res.json())
        .then((data) => setResults(data.activities ?? []))
        .finally(() => setLoading(false));
    }, 300);

    return () => clearTimeout(handle);
  }, [age, difficulty, domain, keyword]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-4">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="كلمة مفتاحية أو مهارة"
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none ring-0 transition focus:border-slate-400"
        />
        <select value={domain} onChange={(e) => setDomain(e.target.value)} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <option value="all">كل المجالات</option>
          {domains.map((item) => (
            <option key={item.slug} value={item.slug}>{item.title}</option>
          ))}
        </select>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <option value="all">كل المستويات</option>
          <option value="تمهيدي">تمهيدي</option>
          <option value="متوسط">متوسط</option>
          <option value="متدرج">متدرج</option>
          <option value="سهل">سهل</option>
        </select>
        <select value={age} onChange={(e) => setAge(e.target.value)} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <option value="all">كل الأعمار</option>
          <option value="5–7 سنوات">5–7 سنوات</option>
          <option value="6–8 سنوات">6–8 سنوات</option>
          <option value="7–10 سنوات">7–10 سنوات</option>
          <option value="8–12 سنة">8–12 سنة</option>
        </select>
      </div>

      <div className="flex items-center justify-between rounded-[24px] bg-slate-900 px-5 py-4 text-white">
        <p className="text-sm text-slate-200">نتائج البحث المتقدم</p>
        <p className="text-lg font-bold">{loading ? "..." : `${results.length} نشاط`}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {results.map((activity) => (
          <Link
            key={activity.slug}
            href={`/activities/${activity.slug}`}
            className="group rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ backgroundColor: activity.domain_color }}>
                {activity.domain_title}
              </span>
              <span className="text-xs text-slate-500">{activity.duration}</span>
            </div>
            <h3 className="mb-2 text-xl font-bold text-slate-900">{activity.title}</h3>
            <p className="mb-4 text-sm leading-7 text-slate-600">{activity.summary}</p>
            <div className="flex flex-wrap gap-2 text-xs text-slate-500">
              <span className="rounded-full bg-slate-100 px-3 py-1">{activity.target_age}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1">{activity.difficulty}</span>
            </div>
          </Link>
        ))}
        {!loading && results.length === 0 && (
          <p className="col-span-full text-center text-sm text-slate-400">لا توجد نتائج مطابقة.</p>
        )}
      </div>
    </div>
  );
}
