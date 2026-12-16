import { Suspense } from "react";

import { BestSellers } from "@/components/home/BestSellers";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { CustomBanner } from "@/components/home/CustomBanner";
import { GuidanceBanner } from "@/components/home/GuidanceBanner";
import { HeroBanner } from "@/components/home/HeroBanner";
import { HeroSlider } from "@/components/home/HeroSlider";
import { ReviewStrip } from "@/components/home/ReviewStrip";
import { SectionSkeleton } from "@/components/home/SectionSkeleton";
import { ShopByShape } from "@/components/home/ShopByShape";
import { ShopByStyle } from "@/components/home/ShopByStyle";
import { TrustBadges } from "@/components/home/TrustBadges";
import { WhyLabGrown } from "@/components/home/WhyLabGrown";
import { getBestSellers, getCategories, getRingStyleTiles, getShapeTiles } from "@/lib/api/catalog";
import { getBanners, getLatestReviews, getPortfolio } from "@/lib/api/content";
import { STONE_TYPES } from "@/lib/constants";
import { customBanner, heroSlides } from "@/lib/home-banners";
import { CUSTOM_BANNER, HERO_BANNER, HOME_CATEGORIES } from "@/lib/mock/home";

/** Hero slides from Admin → Banners; the built-in hero when the API is down or empty. */
async function HomeHero() {
  const banners = await getBanners().catch(() => []);
  return <HeroSlider slides={heroSlides(banners)} />;
}

/** "Custom made" band: Admin → Banners (SUB) copy + Admin → Portfolio photos. */
async function HomeCustomBanner() {
  const [banners, portfolio] = await Promise.all([
    getBanners().catch(() => []),
    getPortfolio().catch(() => []),
  ]);
  return <CustomBanner content={customBanner(banners, portfolio)} />;
}

/**
 * Home category tiles: the top-level categories from Admin → Categories (in their sort order,
 * with the image set there). Falls back to the draft list when the API is down or empty.
 */
async function HomeCategories() {
  const categories = await getCategories().catch(() => []);
  const topLevel = categories.filter((c) => c.parentSlug === null);
  return (
    <CategoryGrid
      categories={
        topLevel.length > 0 ? topLevel : HOME_CATEGORIES.map((c) => ({ ...c, image: null }))
      }
    />
  );
}

/** Best-seller tabs: one per top-level category; empty categories are dropped. Hidden when the API is down. */
async function HomeBestSellers() {
  const categories = await getCategories().catch(() => []);
  const topLevel = categories.filter((c) => c.parentSlug === null);
  const tabs = await Promise.all(
    topLevel.map(async (c) => ({
      slug: c.slug,
      name: c.name,
      products: await getBestSellers(c.slug).catch(() => []),
    })),
  );
  return <BestSellers tabs={tabs} />;
}

/** Ring style tiles per center stone, built from the live catalogue. Hidden when the API is down. */
async function HomeRingStyles() {
  const [labDiamond, moissanite] = await Promise.all(
    (["LAB_DIAMOND", "MOISSANITE"] as const).map((stone) =>
      getRingStyleTiles(stone).catch(() => []),
    ),
  );
  return (
    <ShopByStyle
      tabs={[
        { stone: "LAB_DIAMOND", label: STONE_TYPES[0].name, tiles: labDiamond },
        { stone: "MOISSANITE", label: STONE_TYPES[1].name, tiles: moissanite },
      ]}
    />
  );
}

/** Newest approved customer reviews; nothing is shown until there are some. */
async function HomeReviews() {
  return <ReviewStrip reviews={await getLatestReviews().catch(() => [])} />;
}

/** Shape grid with photos and blurbs from Admin → Stone shapes (built-in list when the API is down). */
async function HomeShapes() {
  return <ShopByShape shapes={await getShapeTiles()} />;
}

/**
 * Section order is provisional — reorder freely when the final mockup arrives.
 * Each data section streams in behind its own <Suspense>, so the hero and static sections
 * show at once instead of waiting for the slowest catalogue request.
 */
export default function HomePage() {
  return (
    <>
      <Suspense fallback={<HeroBanner banner={HERO_BANNER} />}>
        <HomeHero />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <HomeRingStyles />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <HomeShapes />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <HomeBestSellers />
      </Suspense>
      <WhyLabGrown />
      <Suspense fallback={<CustomBanner content={CUSTOM_BANNER} />}>
        <HomeCustomBanner />
      </Suspense>
      <Suspense fallback={<SectionSkeleton tiles={4} />}>
        <HomeCategories />
      </Suspense>
      <GuidanceBanner />
      <Suspense>
        <HomeReviews />
      </Suspense>
      <TrustBadges />
    </>
  );
}
