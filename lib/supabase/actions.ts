"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "./server";
import type { UserRole } from "./types";

export type AuthState = { error: string | null };

const ROLE_HOME: Record<UserRole, string> = {
  admin: "/admin",
  teacher: "/teachers",
  parent: "/parents",
};

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." };
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  const profile = profileData as { role: UserRole } | null;

  revalidatePath("/", "layout");
  redirect(next || (profile ? ROLE_HOME[profile.role] : "/dashboard"));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("fullName") ?? "");
  const role = String(formData.get("role") ?? "parent") as UserRole;

  if (password.length < 8) {
    return { error: "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role: role === "admin" ? "parent" : role },
    },
  });

  if (error) {
    return { error: "تعذّر إنشاء الحساب. قد يكون البريد الإلكتروني مستخدمًا مسبقًا." };
  }

  redirect("/login?confirm=1");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}