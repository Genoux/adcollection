import type { TaxonomyRef } from "@/entities/taxonomy";
import { AD_FACETS, type AdFacetKey } from "@/features/ads/schemas";
import { getTags } from "@/features/taxonomy/queries/get-tags";

export async function getFilterTags(): Promise<Record<AdFacetKey, TaxonomyRef[]>> {
  const tagsByFacet = await Promise.all(
    AD_FACETS.map(async ({ key, collection }) => [key, await getTags(collection)] as const),
  );
  return Object.fromEntries(tagsByFacet) as Record<AdFacetKey, TaxonomyRef[]>;
}
