export const ARTICLE_CATEGORIES = [
  { value: "down_syndrome", label: "متلازمة داون" },
  { value: "autism", label: "اضطراب طيف التوحد" },
  { value: "intellectual_disability", label: "الإعاقة الذهنية" },
  { value: "speech", label: "النطق واللغة" },
  { value: "behavior", label: "السلوك" },
  { value: "independence", label: "الاستقلالية ومهارات الحياة" },
  { value: "activities", label: "الأنشطة التربوية" },
  { value: "parents", label: "إرشاد الأهل" },
] as const;

export type ArticleCategoryValue = (typeof ARTICLE_CATEGORIES)[number]["value"];

export function articleCategoryLabel(value: string): string {
  return ARTICLE_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}
