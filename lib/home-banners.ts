import type { Banner, PortfolioItem } from "@/lib/api/schemas";
import { CUSTOM_BANNER, HERO_BANNER } from "@/lib/mock/home";
import type { CustomBannerContent, HeroBannerContent } from "@/types/content";

const cta = (b: Banner) =>
  b.ctaLabel && b.ctaUrl ? { label: b.ctaLabel, href: b.ctaUrl } : undefined;

/**
 * Hero slides from Admin → Banners (HERO). A banner without a photo uses the default hero
 * photo; no banners (or the API down) shows the built-in hero.
 */
export function heroSlides(banners: Banner[]): HeroBannerContent[] {
  const slides = banners
    .filter((b) => b.placement === "HERO")
    .map((b) => ({
      eyebrow: b.eyebrow ?? "",
      heading: b.heading,
      subtext: b.subtext ?? "",
      cta: cta(b),
      imageLabel: b.image ? b.heading : HERO_BANNER.imageLabel,
      image: b.image ?? HERO_BANNER.image,
    }));
  return slides.length ? slides : [HERO_BANNER];
}

/**
 * "Custom made" band: copy from the first SUB banner, before/after photos from the first
 * portfolio item with a customer sketch. Each part falls back to the built-in content.
 */
export function customBanner(banners: Banner[], portfolio: PortfolioItem[]): CustomBannerContent {
  const sub = banners.find((b) => b.placement === "SUB");
  const work = portfolio.find((p) => p.sketchUrl);
  return {
    eyebrow: sub ? (sub.eyebrow ?? "") : CUSTOM_BANNER.eyebrow,
    heading: sub?.heading ?? CUSTOM_BANNER.heading,
    subtext: sub ? (sub.subtext ?? "") : CUSTOM_BANNER.subtext,
    cta: sub ? cta(sub) : CUSTOM_BANNER.cta,
    before: work?.sketchUrl
      ? {
          label: CUSTOM_BANNER.before.label,
          image: work.sketchUrl,
          alt: `Customer's reference for ${work.title}`,
        }
      : CUSTOM_BANNER.before,
    after: work
      ? { label: CUSTOM_BANNER.after.label, image: work.finalUrl, alt: work.title }
      : CUSTOM_BANNER.after,
  };
}
