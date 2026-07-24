"use client";

import Link from "next/link";
import { useActionState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { signIn, type AuthState } from "@/lib/supabase/actions";

const initialState: AuthState = { error: null };

function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "";
  const justRegistered = searchParams.get("confirm") === "1";

  return (
    <div className="container-shell flex min-h-[70vh] items-center justify-center py-12">
      <div className="section-card w-full max-w-md p-8">
        <h1 className="section-title text-center">تسجيل الدخول</h1>
        <p className="mt-2 text-center section-copy !text-sm">
          مرحبًا بعودتك إلى منصة يونس.
        </p>

        {justRegistered && (
          <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-700">
            تم إنشاء الحساب. يرجى تفقد بريدك الإلكتروني لتأكيد التسجيل قبل الدخول.
          </p>
        )}

        <form action={formAction} className="mt-8 space-y-4">
          <input type="hidden" name="next" value={next} />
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
              dir="ltr"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-right text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              placeholder="••••••••"
            />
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
            {pending ? "جاري الدخول..." : "دخول"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          ليس لديك حساب؟{" "}
          <Link href="/signup" className="font-bold text-indigo-600 hover:underline">
            إنشاء حساب جديد
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-center py-12">جاري التحميل...</div>}>
      <LoginForm />
    </Suspense>
  );
}