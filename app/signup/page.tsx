"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp, type AuthState } from "@/lib/supabase/actions";

const initialState: AuthState = { error: null };

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(signUp, initialState);

  return (
    <div className="container-shell flex min-h-[70vh] items-center justify-center py-12">
      <div className="section-card w-full max-w-md p-8">
        <h1 className="section-title text-center">إنشاء حساب</h1>
        <p className="mt-2 text-center section-copy !text-sm">
          انضم إلى منصة يونس كولي أمر أو معلّم.
        </p>

        <form action={formAction} className="mt-8 space-y-4">
          <div>
            <label htmlFor="fullName" className="mb-1 block text-sm font-bold text-slate-700">
              الاسم الكامل
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-right text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-bold text-slate-700">
              البريد الإلكتروني
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              dir="ltr"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-right text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              placeholder="example@email.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-bold text-slate-700">
              كلمة المرور
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              dir="ltr"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-right text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              placeholder="8 أحرف على الأقل"
            />
          </div>

          <div>
            <span className="mb-2 block text-sm font-bold text-slate-700">أنا</span>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex cursor-pointer items-center justify-center rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 has-[:checked]:border-indigo-400 has-[:checked]:bg-indigo-50 has-[:checked]:text-indigo-700">
                <input type="radio" name="role" value="parent" defaultChecked className="sr-only" />
                ولي أمر
              </label>
              <label className="flex cursor-pointer items-center justify-center rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 has-[:checked]:border-indigo-400 has-[:checked]:bg-indigo-50 has-[:checked]:text-indigo-700">
                <input type="radio" name="role" value="teacher" className="sr-only" />
                معلّم/ة
              </label>
            </div>
          </div>

          {state.error && (
            <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {pending ? "جاري الإنشاء..." : "إنشاء الحساب"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          لديك حساب بالفعل؟{" "}
          <Link href="/login" className="font-bold text-indigo-600 hover:underline">
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </div>
  );
}
