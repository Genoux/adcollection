import { z } from "zod";

export const AD_SORT_VALUES = ["newest", "oldest", "score", "title-asc", "title-desc"] as const;

export type AdSort = (typeof AD_SORT_VALUES)[number];

export const DEFAULT_AD_SORT: AdSort = "newest";

export const AD_SORT_LABELS: Record<AdSort, string> = {
  newest: "Newest",
  oldest: "Oldest",
  score: "Best rated",
  "title-asc": "A to Z",
  "title-desc": "Z to A",
};

export const AD_FACETS = [
  { key: "contentTypes", label: "Content type", collection: "content-types" },
  { key: "industries", label: "Industry", collection: "industries" },
  { key: "niches", label: "Niche", collection: "niches" },
  { key: "angles", label: "Angle", collection: "angles" },
  { key: "platforms", label: "Platform", collection: "platforms" },
  { key: "objectives", label: "Objective", collection: "objectives" },
  { key: "markets", label: "Market", collection: "markets" },
] as const;

export type AdFacetKey = (typeof AD_FACETS)[number]["key"];

// Accepts both a real array (client calls) and a comma-separated string (URL
// search params via `?industries=beauty,fashion` or nuqs' default array format).
const csvStringArray = z
  .union([z.array(z.string()), z.string()])
  .transform((value) =>
    (Array.isArray(value) ? value : value.split(",")).map((v) => v.trim()).filter(Boolean),
  )
  .default([]);

export const adFilterSchema = z.object({
  contentTypes: csvStringArray,
  industries: csvStringArray,
  angles: csvStringArray,
  platforms: csvStringArray,
  objectives: csvStringArray,
  niches: csvStringArray,
  markets: csvStringArray,
  search: z.string().trim().default(""),
  sort: z.enum(AD_SORT_VALUES).default(DEFAULT_AD_SORT),
  cursor: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).default(24),
});

export type AdFilter = z.infer<typeof adFilterSchema>;

// Search params are user-controlled, so `?limit=abc` or `?sort=trending` must not
// take a page down. Anything unparseable falls back to the unfiltered defaults.
export function parseAdFilter(input: unknown): AdFilter {
  const result = adFilterSchema.safeParse(input);
  return result.success ? result.data : adFilterSchema.parse({});
}

export function hasActiveFilter(filter: AdFilter): boolean {
  return (
    AD_FACETS.some(({ key }) => filter[key].length > 0) ||
    filter.search !== "" ||
    filter.sort !== DEFAULT_AD_SORT
  );
}
