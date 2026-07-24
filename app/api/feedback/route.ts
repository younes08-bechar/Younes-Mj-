import { createClient } from "@/lib/supabase/server";
import { isRateLimited, getClientIp } from "@/lib/rate-limit";

const MAX_TEXT_CHARS = 6000;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(`feedback:${ip}`, 60_000, 30)) {
    return Response.json({ error: "الرجاء الانتظار قليلًا." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim().slice(0, MAX_TEXT_CHARS) : "";
  const answer = typeof body?.answer === "string" ? body.answer.trim().slice(0, MAX_TEXT_CHARS) : "";
  const rating = body?.rating === "up" || body?.rating === "down" ? body.rating : null;
  const sources: string[] = Array.isArray(body?.sources)
    ? body.sources.filter((s: unknown): s is string => typeof s === "string").slice(0, 20)
    : [];

  if (!question || !answer || !rating) {
    return Response.json({ error: "بيانات غير مكتملة." }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await (supabase.from("assistant_feedback") as any).insert({
    question,
    answer,
    rating,
    sources: sources.length > 0 ? sources : null,
  });

  if (error) {
    console.error("feedback insert failed", error);
    return Response.json({ error: "تعذّر إرسال التقييم." }, { status: 500 });
  }

  return Response.json({ ok: true });
}