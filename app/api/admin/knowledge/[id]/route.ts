import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { KbCategory } from "@/lib/supabase/types";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, isAdmin: false as const };

  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  const profile = data as { role: string } | null;

  return { supabase, isAdmin: profile?.role === "admin" };
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const update: Partial<{ title: string; category: KbCategory }> = {};
  if (typeof body.title === "string" && body.title.trim()) update.title = body.title.trim();
  if (typeof body.category === "string") update.category = body.category as KbCategory;

  const { error } = await (supabase.from("knowledge_documents") as any).update(update).eq("id", id);
  if (error) {
    return NextResponse.json({ error: "تعذّر تحديث الوثيقة." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  // knowledge_chunks has ON DELETE CASCADE on document_id, so this removes the embeddings too.
  const { error } = await supabase.from("knowledge_documents").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "تعذّر حذف الوثيقة." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}