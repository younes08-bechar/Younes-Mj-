import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/lib/supabase/actions";
import type { UserRole } from "@/lib/supabase/types";

const ROLE_LABEL: Record<UserRole, string> = {
  admin: "الإدارة",
  teacher: "المعلّم",
  parent: "ولي الأمر",
};

const ROLE_HOME: Record<UserRole, string> = {
  admin: "/admin",
  teacher: "/teachers",
  parent: "/parents",
};

export async function AuthNav() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          تسجيل الدخول
        </Link>
        <Link
          href="/signup"
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          إنشاء حساب
        </Link>
      </div>
    );
  }

  const { data } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  const profile = data as any;
  const role = (profile?.role as UserRole) ?? "parent";

  return (
    <div className="flex items-center gap-2">
      <Link
        href={ROLE_HOME[role]}
        className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
      >
        {profile?.full_name ?? "حسابي"} · {ROLE_LABEL[role]}
      </Link>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          تسجيل الخروج
        </button>
      </form>
    </div>
  );
}