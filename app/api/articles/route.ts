import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().slice(0, 200) ?? "";
  const category = searchParams.get("category")?.trim() ?? "";

  const supabase = await createClient();
  let query = supabase
    .from("articles")
    .select("id, slug, title, excerpt, category, cover_emoji, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(60);

  if (category) {
    query = query.eq("category", category);
  }
  if (q) {
    query = query.or(`title.ilike.%${q}%,excerpt.ilike.%${q}%,body.ilike.%${q}%`);
  }

  const { data, error } = await query;
  if (error) {
    return Response.json({ error: "تعذّر جلب المقالات." }, { status: 500 });
  }

  return Response.json({ articles: data });
}
