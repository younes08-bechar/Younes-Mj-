import { createClient } from "@/lib/supabase/server";
import { embed } from "@/lib/ai/rag";
import { linesToArray } from "@/lib/utils/list-field";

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

const LIST_FIELD_TO_COLUMN: Record<string, string> = {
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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return Response.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const { data, error } = await supabase.from("activities").select("*").eq("id", id).single();
  if (error || !data) {
    return Response.json({ error: "النشاط غير موجود." }, { status: 404 });
  }

  return Response.json({ activity: data });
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

  const simpleFields: Record<string, string> = {
    title: "title",
    summary: "summary",
    domainSlug: "domain_slug",
    domainTitle: "domain_title",
    domainColor: "domain_color",
    generalObjective: "general_objective",
    proceduralObjective: "procedural_objective",
    targetAge: "target_age",
    difficulty: "difficulty",
    duration: "duration",
    visualHint: "visual_hint",
  };

  for (const [key, column] of Object.entries(simpleFields)) {
    if (typeof body[key] === "string") update[column] = body[key].trim();
  }
  for (const [key, column] of Object.entries(LIST_FIELD_TO_COLUMN)) {
    if (typeof body[key] === "string") update[column] = linesToArray(body[key]);
  }
  if (typeof body.published === "boolean") update.published = body.published;

  if (update.title || update.summary) {
    const { data: current } = await supabase.from("activities").select("title, summary").eq("id", id).single();
    const currentActivity = current as { title: string; summary: string } | null;
    const title = (update.title as string) ?? currentActivity?.title ?? "";
    const summary = (update.summary as string) ?? currentActivity?.summary ?? "";
    try {
      update.embedding = await embed(`${title}\n\n${summary}`);
    } catch (err) {
      console.error("activity re-embedding failed, keeping previous embedding", err);
    }
  }

  update.updated_at = new Date().toISOString();

  const { error } = await (supabase.from("activities") as any).update(update).eq("id", id);
  if (error) {
    return Response.json({ error: "تعذّر تحديث النشاط." }, { status: 500 });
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

  const { error } = await supabase.from("activities").delete().eq("id", id);
  if (error) {
    return Response.json({ error: "تعذّر حذف النشاط." }, { status: 500 });
  }

  return Response.json({ ok: true });
}