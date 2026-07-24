import { createClient } from "@/lib/supabase/server";
import { embed } from "@/lib/ai/rag";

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

  const { data, error } = await supabase
    .from("articles")
    .select("id, slug, title, excerpt, body, category, cover_emoji, published")
    .eq("id", id)
    .single();

  if (error || !data) {
    return Response.json({ error: "المقال غير موجود." }, { status: 404 });
  }

  return Response.json({ article: data });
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
  if (typeof body.excerpt === "string" && body.excerpt.trim()) update.excerpt = body.excerpt.trim();
  if (typeof body.body === "string" && body.body.trim()) update.body = body.body.trim();
  if (typeof body.category === "string") update.category = body.category;
  if (typeof body.coverEmoji === "string" && body.coverEmoji.trim()) update.cover_emoji = body.coverEmoji.trim();
  if (typeof body.published === "boolean") update.published = body.published;

  if (update.title || update.excerpt) {
    const { data: current } = await supabase
      .from("articles")
      .select("title, excerpt")
      .eq("id", id)
      .single();
    const currentArticle = current as { title: string; excerpt: string } | null;
    const title = (update.title as string) ?? currentArticle?.title ?? "";
    const excerpt = (update.excerpt as string) ?? currentArticle?.excerpt ?? "";
    try {
      update.embedding = await embed(`${title}\n\n${excerpt}`);
    } catch (err) {
      console.error("article re-embedding failed, keeping previous embedding", err);
    }
  }

  update.updated_at = new Date().toISOString();

  const { error } = await (supabase.from("articles") as any).update(update).eq("id", id);
  if (error) {
    return Response.json({ error: "تعذّر تحديث المقال." }, { status: 500 });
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

  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) {
    return Response.json({ error: "تعذّر حذف المقال." }, { status: 500 });
  }

  return Response.json({ ok: true });
}