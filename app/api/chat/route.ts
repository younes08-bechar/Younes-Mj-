import { createClient } from "@/lib/supabase/server";
import { getOpenAI, CHAT_MODEL } from "@/lib/ai/openai";
import {
  embed,
  retrieveContext,
  retrieveRelatedArticles,
  retrieveRelatedActivities,
  retrieveRelatedTechnicalCards,
} from "@/lib/ai/rag";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import { isRateLimited, getClientIp } from "@/lib/rate-limit";

export const maxDuration = 60;

const MAX_MESSAGE_CHARS = 4000;
const MAX_HISTORY_MESSAGES = 12;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(`chat:${ip}`, 60_000, 15)) {
    return Response.json(
      { error: "عدد كبير من الطلبات. الرجاء الانتظار قليلًا قبل المحاولة مجددًا." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, MAX_MESSAGE_CHARS) : "";
  const clientHistory: { role: "user" | "assistant"; content: string }[] = Array.isArray(body?.history)
    ? body.history
        .filter(
          (m: unknown): m is { role: string; content: string } =>
            !!m &&
            typeof (m as { role?: unknown }).role === "string" &&
            typeof (m as { content?: unknown }).content === "string"
        )
        .filter((m: { role: string }) => m.role === "user" || m.role === "assistant")
        .slice(-MAX_HISTORY_MESSAGES)
        .map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "assistant",
          content: m.content.slice(0, MAX_MESSAGE_CHARS),
        }))
    : [];

  if (!message) {
    return Response.json({ error: "الرسالة فارغة." }, { status: 400 });
  }

  // Public endpoint; the anon-key server client is enough because RLS allows
  // anonymous reads of the knowledge base and published articles.
  const supabase = await createClient();

  let retrieved: Awaited<ReturnType<typeof retrieveContext>> = [];
  let relatedArticles: Awaited<ReturnType<typeof retrieveRelatedArticles>> = [];
  let relatedActivities: Awaited<ReturnType<typeof retrieveRelatedActivities>> = [];
  let relatedTechnicalCards: Awaited<ReturnType<typeof retrieveRelatedTechnicalCards>> = [];
  try {
    const queryEmbedding = await embed(message);
    [retrieved, relatedArticles, relatedActivities, relatedTechnicalCards] = await Promise.all([
      retrieveContext(supabase, queryEmbedding),
      retrieveRelatedArticles(supabase, queryEmbedding),
      retrieveRelatedActivities(supabase, queryEmbedding),
      retrieveRelatedTechnicalCards(supabase, queryEmbedding),
    ]);
  } catch (err) {
    console.error("RAG retrieval failed, continuing without knowledge base context", err);
  }

  // No login on a public endpoint -> address as a parent by default, the platform's primary audience.
  const systemPrompt = buildSystemPrompt("parent", retrieved);

  const openai = getOpenAI();
  const stream = await openai.chat.completions.create({
    model: CHAT_MODEL,
    stream: true,
    temperature: 0.4,
    messages: [
      { role: "system", content: systemPrompt },
      ...clientHistory,
      { role: "user", content: message },
    ],
  });

  // Dedupe sources by document, keep the strongest match's title.
  const sources = Array.from(
    new Map(retrieved.map((c) => [c.document_id, { title: c.document_title, category: c.category }])).values()
  );

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        controller.enqueue(
          encoder.encode(
            `event: meta\ndata: ${JSON.stringify({
              sources,
              relatedArticles: relatedArticles.map((a) => ({
                slug: a.slug,
                title: a.title,
                excerpt: a.excerpt,
                category: a.category,
                coverEmoji: a.cover_emoji,
              })),
              relatedActivities: relatedActivities.map((a) => ({
                slug: a.slug,
                title: a.title,
                summary: a.summary,
                domainTitle: a.domain_title,
                domainColor: a.domain_color,
              })),
              relatedTechnicalCards: relatedTechnicalCards.map((c) => ({
                slug: c.slug,
                title: c.title,
                intro: c.intro,
                category: c.category,
              })),
            })}\n\n`
          )
        );

        for await (const part of stream) {
          const delta = part.choices[0]?.delta?.content ?? "";
          if (delta) {
            controller.enqueue(
              encoder.encode(`event: token\ndata: ${JSON.stringify({ delta })}\n\n`)
            );
          }
        }
        controller.enqueue(encoder.encode(`event: done\ndata: {}\n\n`));
      } catch (err) {
        console.error("chat stream error", err);
        controller.enqueue(
          encoder.encode(
            `event: error\ndata: ${JSON.stringify({ error: "حدث خطأ أثناء توليد الرد." })}\n\n`
          )
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
