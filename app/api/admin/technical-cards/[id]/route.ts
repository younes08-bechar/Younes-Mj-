import { createClient } from "@/lib/supabase/server";
import { embed } from "@/lib/ai/rag";
import { parseSections } from "@/lib/technical-cards/sections";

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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return Response.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const { data, error } = await supabase.from("technical_cards").select("*").eq("id", id).single();
  if (error || !data) {
    return Response.json({ error: "البطاقة غير موجودة." }, { status: 404 });
  }

  return Response.json({ card: data });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return Response.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const update: Record<string, unknown> = {};

  if (typeof body.title === "string" && body.title.trim()) update.title = body.title.trim();
  if (typeof body.intro === "string" && body.intro.trim()) update.intro = body.intro.trim();
  if (typeof body.category === "string") update.category = body.category.trim();
  if (typeof body.sectionsText === "string") {
    const sections = parseSections(body.sectionsText);
    if (sections.length > 0) update.sections = sections;
  }
  if (typeof body.published === "boolean") update.published = body.published;

  if (update.title || update.intro) {
    const { data: current } = await supabase.from("technical_cards").select("title, intro").eq("id", id).single();
    const currentCard = current as { title: string; intro: string } | null;
    const title = (update.title as string) ?? currentCard?.title ?? "";
    const intro = (update.intro as string) ?? currentCard?.intro ?? "";
    try {
      update.embedding = await embed(`${title}\n\n${intro}`);
    } catch (err) {
      console.error("technical card re-embedding failed, keeping previous embedding", err);
    }
  }

  update.updated_at = new Date().toISOString();

  const { error } = await (supabase.from("technical_cards") as any).update(update).eq("id", id);
  if (error) {
    return Response.json({ error: "تعذّر تحديث البطاقة." }, { status: 500 });
  }

  return Response.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return Response.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const { error } = await supabase.from("technical_cards").delete().eq("id", id);
  if (error) {
    return Response.json({ error: "تعذّر حذف البطاقة." }, { status: 500 });
  }

  return Response.json({ ok: true });
}