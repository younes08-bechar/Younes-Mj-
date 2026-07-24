import { createClient } from "@/lib/supabase/server";
import { embed } from "@/lib/ai/rag";
import { slugify, withUniqueSuffix } from "@/lib/articles/slugify";
import { parseSections } from "@/lib/technical-cards/sections";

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
    .from("technical_cards")
    .select("id, slug, title, category, intro, published, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: "تعذّر جلب البطاقات." }, { status: 500 });
  }

  return Response.json({ cards: data });
}

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) {
    return Response.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const title = String(body.title ?? "").trim();
  const intro = String(body.intro ?? "").trim();
  const category = String(body.category ?? "أولياء الأمور").trim();
  const sectionsText = String(body.sectionsText ?? "");
  const sections = parseSections(sectionsText);

  if (!title || !intro || sections.length === 0) {
    return Response.json(
      { error: "العنوان والمقدمة وقسم واحد على الأقل مطلوبون." },
      { status: 400 }
    );
  }

  let slug = slugify(title);
  if (!slug) slug = withUniqueSuffix("بطاقة");
  const { data: clash } = await supabase.from("technical_cards").select("id").eq("slug", slug).maybeSingle();
  if (clash) slug = withUniqueSuffix(slug);

  let embedding: number[] | null = null;
  try {
    embedding = await embed(`${title}\n\n${intro}`);
  } catch (err) {
    console.error("technical card embedding failed, saving without it", err);
  }

  const { data, error } = await (supabase
    .from("technical_cards") as any)
    .insert({
      slug,
      title,
      category,
      intro,
      sections,
      embedding,
      published: body.published !== false,
      created_by: user.id,
    })
    .select("id, slug")
    .single();

  if (error || !data) {
    console.error("technical card insert failed", error);
    return Response.json({ error: "تعذّر إنشاء البطاقة." }, { status: 500 });
  }

  return Response.json({ ok: true, id: data.id, slug: data.slug });
}