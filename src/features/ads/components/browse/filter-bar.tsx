"use client";

import {
  debounce,
  parseAsArrayOf,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import type { TaxonomyRef } from "@/entities/taxonomy";
import {
  AD_FACETS,
  AD_SORT_VALUES,
  type AdFacetKey,
  DEFAULT_AD_SORT,
} from "@/features/ads/schemas";
import { FilterDrawer } from "./filter-drawer";
import { SearchInput } from "./search-input";
import { SortMenu } from "./sort-menu";

const facetList = parseAsArrayOf(parseAsString).withDefault([]);

const filterParsers = {
  ...(Object.fromEntries(AD_FACETS.map(({ key }) => [key, facetList])) as Record<
    AdFacetKey,
    typeof facetList
  >),
  search: parseAsString.withDefault(""),
  sort: parseAsStringLiteral(AD_SORT_VALUES).withDefault(DEFAULT_AD_SORT),
};

// Sort is a view preference rather than a narrowing, so "Clear" leaves it alone.
const clearedFilters = {
  ...Object.fromEntries(AD_FACETS.map(({ key }) => [key, null])),
  search: null,
};

// The input updates instantly; only the URL (and so the server query) waits for
// typing to pause. Emptying the box applies at once so clearing never lags.
const SEARCH_DEBOUNCE_MS = 300;

type FilterBarProps = Record<AdFacetKey, TaxonomyRef[]>;

export function FilterBar(props: FilterBarProps) {
  const [filters, setFilters] = useQueryStates(filterParsers, { shallow: false });
  const activeCount =
    AD_FACETS.reduce((sum, { key }) => sum + filters[key].length, 0) + (filters.search ? 1 : 0);

  const sections = AD_FACETS.map(({ key, label }) => ({
    key,
    label,
    options: props[key].map((ref) => ({ value: ref.slug, label: ref.name })),
    selected: filters[key],
  }));

  return (
    <div className="flex items-center gap-2">
      <FilterDrawer
        sections={sections}
        activeCount={activeCount}
        onChange={(key, values) => setFilters({ [key]: values })}
        onClear={() => setFilters(clearedFilters)}
      />
      <SearchInput
        value={filters.search}
        onChange={(search) =>
          setFilters(
            { search },
            { limitUrlUpdates: search ? debounce(SEARCH_DEBOUNCE_MS) : undefined },
          )
        }
      />
      <div className="ml-auto">
        <SortMenu value={filters.sort} onChange={(sort) => setFilters({ sort })} />
      </div>
    </div>
  );
}
