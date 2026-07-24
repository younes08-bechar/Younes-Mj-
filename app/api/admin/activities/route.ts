import { createClient } from "@/lib/supabase/server";
import { embed } from "@/lib/ai/rag";
import { slugify, withUniqueSuffix } from "@/lib/articles/slugify";
import { linesToArray } from "@/lib/utils/list-field";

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

const LIST_FIELDS = [
  "requiredMaterials",
  "preparation",
  "warmup",
  "application",
  "reinforcement",
  "evaluation",
  "expectedOutcomes",
  "reinforcementTechniques",
  "commonMistakes",
  "parentRecommendations",
  "teacherRecommendations",
  "safetyNotes",
  "adaptations",
  "keywords",
] as const;

const LIST_FIELD_TO_COLUMN: Record<(typeof LIST_FIELDS)[number], string> = {
  requiredMaterials: "required_materials",
  preparation: "preparation",
  warmup: "warmup",
  application: "application",
  reinforcement: "reinforcement",
  evaluation: "evaluation",
  expectedOutcomes: "expected_outcomes",
  reinforcementTechniques: "reinforcement_techniques",
  commonMistakes: "common_mistakes",
  parentRecommendations: "parent_recommendations",
  teacherRecommendations: "teacher_recommendations",
  safetyNotes: "safety_notes",
  adaptations: "adaptations",
  keywords: "keywords",
};

export async function GET() {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return Response.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("activities")
    .select("id, slug, title, summary, domain_slug, domain_title, domain_color, target_age, difficulty, published, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: "تعذّر جلب الأنشطة." }, { status: 500 });
  }

  return Response.json({ activities: data });
}

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) {
    return Response.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const title = String(body.title ?? "").trim();
  const summary = String(body.summary ?? "").trim();
  const domainSlug = String(body.domainSlug ?? "").trim();
  const domainTitle = String(body.domainTitle ?? "").trim();
  const domainColor = String(body.domainColor ?? "#7C9CF5").trim();

  if (!title || !summary || !domainSlug || !domainTitle) {
    return Response.json(
      { error: "العنوان والملخص والمجال مطلوبون." },
      { status: 400 }
    );
  }

  let slug = slugify(title);
  if (!slug) slug = withUniqueSuffix("نشاط");
  const { data: clash } = await supabase.from("activities").select("id").eq("slug", slug).maybeSingle();
  if (clash) slug = withUniqueSuffix(slug);

  const row: Record<string, unknown> = {
    slug,
    title,
    summary,
    domain_slug: domainSlug,
    domain_title: domainTitle,
    domain_color: domainColor || "#7C9CF5",
    general_objective: String(body.generalObjective ?? "").trim(),
    procedural_objective: String(body.proceduralObjective ?? "").trim(),
    target_age: String(body.targetAge ?? "").trim(),
    difficulty: String(body.difficulty ?? "").trim(),
    duration: String(body.duration ?? "").trim(),
    visual_hint: String(body.visualHint ?? "").trim(),
    published: body.published !== false,
    created_by: user.id,
  };

  for (const field of LIST_FIELDS) {
    row[LIST_FIELD_TO_COLUMN[field]] = linesToArray(String(body[field] ?? ""));
  }

  try {
    row.embedding = await embed(`${title}\n\n${summary}`);
  } catch (err) {
    console.error("activity embedding failed, saving without it", err);
  }

  const { data, error } = await (supabase.from("activities") as any).insert(row).select("id, slug").single();

  if (error || !data) {
    console.error("activity insert failed", error);
    return Response.json({ error: "تعذّر إنشاء النشاط." }, { status: 500 });
  }

  return Response.json({ ok: true, id: data.id, slug: data.slug });
}