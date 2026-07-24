import "server-only";
import { getOpenAI, EMBEDDING_MODEL } from "./openai";

export type RetrievedChunk = {
  chunk_id: string;
  document_id: string;
  document_title: string;
  category: string;
  content: string;
  similarity: number;
};

export async function embed(text: string): Promise<number[]> {
  const openai = getOpenAI();
  const res = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: text.slice(0, 8000), // guard against pathological input length
  });
  return res.data[0].embedding;
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];
  const openai = getOpenAI();
  const res = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: texts.map((t) => t.slice(0, 8000)),
  });
  return res.data
    .sort((a, b) => a.index - b.index)
    .map((d) => d.embedding);
}

/**
 * Retrieves the most relevant knowledge base chunks for a precomputed query
 * embedding. Returns [] on no match above the similarity threshold — callers
 * must treat that as "nothing found in the knowledge base", not as an error.
 */
export async function retrieveContext(
  supabase: any,
  queryEmbedding: number[],
  matchCount = 6
): Promise<RetrievedChunk[]> {
  const { data, error } = await supabase.rpc("match_knowledge_chunks", {
    query_embedding: queryEmbedding,
    match_count: matchCount,
    min_similarity: 0.3,
  });

  if (error) {
    console.error("retrieveContext: match_knowledge_chunks failed", error);
    return [];
  }

  return (data ?? []) as RetrievedChunk[];
}

export type RelatedActivity = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  domain_title: string;
  domain_color: string;
  similarity: number;
};

export async function retrieveRelatedActivities(
  supabase: any,
  queryEmbedding: number[],
  matchCount = 2
): Promise<RelatedActivity[]> {
  const { data, error } = await supabase.rpc("match_activities", {
    query_embedding: queryEmbedding,
    match_count: matchCount,
    min_similarity: 0.25,
  });

  if (error) {
    console.error("retrieveRelatedActivities: match_activities failed", error);
    return [];
  }

  return (data ?? []) as RelatedActivity[];
}

export type RelatedTechnicalCard = {
  id: string;
  slug: string;
  title: string;
  intro: string;
  category: string;
  similarity: number;
};

export async function retrieveRelatedTechnicalCards(
  supabase: any,
  queryEmbedding: number[],
  matchCount = 2
): Promise<RelatedTechnicalCard[]> {
  const { data, error } = await supabase.rpc("match_technical_cards", {
    query_embedding: queryEmbedding,
    match_count: matchCount,
    min_similarity: 0.25,
  });

  if (error) {
    console.error("retrieveRelatedTechnicalCards: match_technical_cards failed", error);
    return [];
  }

  return (data ?? []) as RelatedTechnicalCard[];
}

export type RelatedArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  cover_emoji: string;
  similarity: number;
};

/**
 * Finds published articles semantically related to a query embedding (reuse
 * the same embedding computed for retrieveContext to avoid a second OpenAI call).
 */
export async function retrieveRelatedArticles(
  supabase: any,
  queryEmbedding: number[],
  matchCount = 3
): Promise<RelatedArticle[]> {
  const { data, error } = await supabase.rpc("match_articles", {
    query_embedding: queryEmbedding,
    match_count: matchCount,
    min_similarity: 0.25,
  });

  if (error) {
    console.error("retrieveRelatedArticles: match_articles failed", error);
    return [];
  }

  return (data ?? []) as RelatedArticle[];
}