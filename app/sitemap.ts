import type { MetadataRoute } from "next";
import { childProfiles, domains } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://example.com"; // update to the real production domain on deploy

  const supabase = await createClient();
  const [{ data: activitiesData }, { data: cardsData }, { data: articlesData }] = await Promise.all([
    supabase.from("activities").select("slug").eq("published", true),
    supabase.from("technical_cards").select("slug").eq("published", true),
    supabase.from("articles").select("slug").eq("published", true),
  ]);

  const activities = activitiesData as any[] | null;
  const cards = cardsData as any[] | null;
  const articles = articlesData as any[] | null;

  return [
    "",
    "/articles",
    "/activities",
    "/domains",
    "/parents",
    "/teachers",
    "/dashboard",
    "/profiles",
    "/search",
    "/printables",
    "/assistant",
    "/contact",
    ...(activities ?? []).map((item) => `/activities/${item.slug}`),
    ...domains.map((item) => `/domains/${item.slug}`),
    ...childProfiles.map((item) => `/profiles/${item.id}`),
    ...(cards ?? []).map((item) => `/printables/${item.slug}`),
    ...(articles ?? []).map((item) => `/articles/${item.slug}`),
  ].map((path) => ({ url: `${base}${path}`, lastModified: new Date() }));
}