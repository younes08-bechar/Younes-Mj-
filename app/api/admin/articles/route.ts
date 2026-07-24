import { createClient } from "@/lib/supabase/server";
import { embed } from "@/lib/ai/rag";
import { slugify, withUniqueSuffix } from "@/lib/articles/slugify";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false as const };

  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  const profile = data as { role: string } | null;

  return { supabase, user, isAdmin: profile?.role === "admin" };
}

export async function GET() {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return Response.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("articles")
    .select("id, slug, title, excerpt, category, cover_emoji, published, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: "تعذّر جلب المقالات." }, { status: 500 });
  }

  return Response.json({ articles: data });
}

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) {
    return Response.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const title = String(body.title ?? "").trim();
  const excerpt = String(body.excerpt ?? "").trim();
  const articleBody = String(body.body ?? "").trim();
  const category = String(body.category ?? "parents").trim();
  const coverEmoji = String(body.coverEmoji ?? "📘").trim() || "📘";
  const published = body.published !== false;

  if (!title || !excerpt || !articleBody) {
    return Response.json({ error: "العنوان والمقتطف والمحتوى مطلوبون." }, { status: 400 });
  }

  let slug = slugify(title);
  if (!slug) slug = withUniqueSuffix("مقال");

  // Ensure uniqueness.
  const { data: clash } = await supabase.from("articles").select("id").eq("slug", slug).maybeSingle();
  if (clash) slug = withUniqueSuffix(slug);

  let embedding: number[] | null = null;
  try {
    embedding = await embed(`${title}\n\n${excerpt}`);
  } catch (err) {
    console.error("article embedding failed, saving without it", err);
  }

  const { data, error } = await (supabase
    .from("articles") as any)
    .insert({
      slug,
      title,
      excerpt,
      body: articleBody,
      category,
      cover_emoji: coverEmoji,
      published,
      embedding,
      created_by: user.id,
    })
    .select("id, slug")
    .single();

  if (error || !data) {
    console.error("article insert failed", error);
    return Response.json({ error: "تعذّر إنشاء المقال." }, { status: 500 });
  }

  return Response.json({ ok: true, id: data.id, slug: data.slug });
}