import type { Database } from "@/lib/supabase/types";

type ActivityRow = Database["public"]["Tables"]["activities"]["Row"];

export type ActivityView = {
  id: string;
  slug: string;
  domainSlug: string;
  domainTitle: string;
  domainColor: string;
  title: string;
  summary: string;
  generalObjective: string;
  proceduralObjective: string;
  targetAge: string;
  difficulty: string;
  duration: string;
  requiredMaterials: string[];
  preparation: string[];
  warmup: string[];
  application: string[];
  reinforcement: string[];
  evaluation: string[];
  expectedOutcomes: string[];
  reinforcementTechniques: string[];
  commonMistakes: string[];
  parentRecommendations: string[];
  teacherRecommendations: string[];
  safetyNotes: string[];
  adaptations: string[];
  visualHint: string;
};

export function toActivityView(row: ActivityRow): ActivityView {
  return {
    id: row.id,
    slug: row.slug,
    domainSlug: row.domain_slug,
    domainTitle: row.domain_title,
    domainColor: row.domain_color,
    title: row.title,
    summary: row.summary,
    generalObjective: row.general_objective,
    proceduralObjective: row.procedural_objective,
    targetAge: row.target_age,
    difficulty: row.difficulty,
    duration: row.duration,
    requiredMaterials: row.required_materials,
    preparation: row.preparation,
    warmup: row.warmup,
    application: row.application,
    reinforcement: row.reinforcement,
    evaluation: row.evaluation,
    expectedOutcomes: row.expected_outcomes,
    reinforcementTechniques: row.reinforcement_techniques,
    commonMistakes: row.common_mistakes,
    parentRecommendations: row.parent_recommendations,
    teacherRecommendations: row.teacher_recommendations,
    safetyNotes: row.safety_notes,
    adaptations: row.adaptations,
    visualHint: row.visual_hint,
  };
}
