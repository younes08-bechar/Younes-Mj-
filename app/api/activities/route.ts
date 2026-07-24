import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().slice(0, 200) ?? "";
  const domain = searchParams.get("domain")?.trim() ?? "";
  const difficulty = searchParams.get("difficulty")?.trim() ?? "";
  const age = searchParams.get("age")?.trim() ?? "";

  const supabase = await createClient();
  let query = supabase
    .from("activities")
    .select(
      "id, slug, title, summary, domain_slug, domain_title, domain_color, target_age, difficulty, duration, visual_hint"
    )
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(120);

  if (domain) query = query.eq("domain_slug", domain);
  if (difficulty) query = query.eq("difficulty", difficulty);
  if (age) query = query.eq("target_age", age);
  if (q) query = query.or(`title.ilike.%${q}%,summary.ilike.%${q}%`);

  const { data, error } = await query;
  if (error) {
    return Response.json({ error: "تعذّر جلب الأنشطة." }, { status: 500 });
  }

  return Response.json({ activities: data });
}
