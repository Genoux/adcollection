import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdCard } from "@/features/ads/components/ad-card";
import { AdGrid } from "@/features/ads/components/ad-grid";
import { FilterBar } from "@/features/ads/components/browse/filter-bar";
import { ResultsGrid } from "@/features/ads/components/browse/results-grid";
import { ResultsSkeleton } from "@/features/ads/components/browse/results-skeleton";
import { getFeaturedAds } from "@/features/ads/queries/get-featured-ads";
import { getFilterTags } from "@/features/ads/queries/get-filter-tags";
import { getLatestAds } from "@/features/ads/queries/get-latest-ads";
import { hasActiveFilter, parseAdFilter } from "@/features/ads/schemas";
import { LogoMarquee } from "@/features/logo-banner/components/logo-marquee";
import { getBannerLogos } from "@/features/logo-banner/queries/get-banner-logos";
import { Container } from "@/shared/components/layout/container";
import { SectionHeader } from "@/shared/components/layout/section-header";
import { Button } from "@/shared/components/ui/button";

export const metadata: Metadata = {
  // The title template only applies to child segments, and this page shares the
  // layout segment, so the prefix is spelled out here.
  title: "AdCollection - Browse UGC video ads",
  description:
    "A deep dive into the strategy behind high-converting ad creative. Browse a curated library of the best-performing video ads, rated on audience grab, watchability, and clarity.",
};

// Reading searchParams makes this page render per request. It must never prerender
// at build: that needs the database and its current schema while migrations run in
// a separate CI job.
export default async function Home({ searchParams }: PageProps<"/">) {
  const filter = parseAdFilter(await searchParams);
  const isFiltering = hasActiveFilter(filter);
  const [filterTags, bannerLogos, featuredAds, latestAds] = await Promise.all([
    getFilterTags(),
    getBannerLogos(),
    getFeaturedAds(),
    isFiltering ? [] : getLatestAds(),
  ]);

  return (
    <>
      <Container className={bannerLogos.length > 0 ? "pt-16 pb-16" : "pt-16 pb-24"}>
        <h1 className="mb-6 max-w-measure-hero text-display text-heading max-lg:text-display-sm">
          A deep dive into the strategy behind high-converting ad creative
        </h1>
        <p className="max-w-measure-lede text-base text-black/60">
          A curated library of the best-performing video ads, rated and broken down so you can learn
          what actually works.
        </p>
      </Container>

      {bannerLogos.length > 0 && (
        <Container className="mb-24">
          <LogoMarquee logos={bannerLogos} />
        </Container>
      )}

      {featuredAds.length > 0 && (
        <Container className="flex flex-col gap-6">
          <SectionHeader title="Featured" />
          <AdGrid>
            {featuredAds.map((ad) => (
              <AdCard key={ad.id} ad={ad} />
            ))}
          </AdGrid>
        </Container>
      )}

      {(isFiltering || latestAds.length > 0) && (
        <Container className="mt-24 flex flex-col gap-5">
          <SectionHeader title="Latest">
            <div className="flex min-w-72 flex-1 items-center gap-2">
              <div className="flex-1">
                <FilterBar {...filterTags} />
              </div>
              <Button asChild variant="subtle" size="sm">
                <Link href="/ads" prefetch>
                  See all
                </Link>
              </Button>
            </div>
          </SectionHeader>
          {isFiltering ? (
            <Suspense key={JSON.stringify(filter)} fallback={<ResultsSkeleton />}>
              <ResultsGrid filter={filter} />
            </Suspense>
          ) : (
            <AdGrid>
              {latestAds.map((ad) => (
                <AdCard key={ad.id} ad={ad} />
              ))}
            </AdGrid>
          )}
        </Container>
      )}
    </>
  );
}
