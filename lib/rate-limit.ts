import "server-only";

// Best-effort in-memory rate limiting. Resets on cold start and isn't shared
// across serverless instances — good enough to blunt casual abuse of public,
// unauthenticated endpoints. For real traffic, swap this for Upstash Redis or
// Vercel KV (same call signature would work as a drop-in replacement).
const buckets = new Map<string, number[]>();

export function isRateLimited(key: string, windowMs: number, maxRequests: number): boolean {
  const now = Date.now();
  const timestamps = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  timestamps.push(now);
  buckets.set(key, timestamps);
  return timestamps.length > maxRequests;
}

export function getClientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
