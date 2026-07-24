import "server-only";
import OpenAI from "openai";

let client: OpenAI | null = null;

/**
 * Server-only OpenAI client. Never import this from a Client Component —
 * the "server-only" import will throw a build error if you try.
 */
export function getOpenAI() {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY is not set. Add it to .env.local (see .env.example)."
      );
    }
    client = new OpenAI({ apiKey });
  }
  return client;
}

export const CHAT_MODEL = "gpt-4o";
export const EMBEDDING_MODEL = "text-embedding-3-small";
export const EMBEDDING_DIMENSIONS = 1536;
