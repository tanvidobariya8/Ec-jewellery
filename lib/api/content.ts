import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";

import { apiGet, apiGetOrNull } from "@/lib/api/client";
import {
  bannerSchema,
  blogPostSchema,
  blogPostSummarySchema,
  faqSchema,
  paginated,
  policyPageSchema,
  portfolioItemSchema,
  publicReviewSchema,
} from "@/lib/api/schemas";

/** Content reads (BE `content` module). Cached on the server; revalidated hourly. */

export async function getFaqs() {
  "use cache";
  cacheLife("hours");
  cacheTag("faqs");
  return apiGet("/faqs", z.array(faqSchema));
}

export async function getBlogPosts() {
  "use cache";
  cacheLife("hours");
  cacheTag("blog");
  const page = await apiGet("/blog?pageSize=100", paginated(blogPostSummarySchema));
  return page.items;
}

export async function getBlogPost(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("blog", `blog:${slug}`);
  return apiGetOrNull(`/blog/${encodeURIComponent(slug)}`, blogPostSchema);
}

/** Policy pages stored in the BE `pages` table. */
export const POLICY_SLUGS = ["shipping", "returns", "privacy", "terms"] as const;

export async function getPolicyPage(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("pages", `page:${slug}`);
  return apiGetOrNull(`/pages/${encodeURIComponent(slug)}`, policyPageSchema);
}

/** Active home banners (Admin → Banners), HERO and SUB, in their sort order. */
export async function getBanners() {
  "use cache";
  cacheLife("hours");
  cacheTag("banners");
  return apiGet("/banners", z.array(bannerSchema));
}

/** Custom work: sketch → CAD → finished piece (Admin → Portfolio). */
export async function getPortfolio() {
  "use cache";
  cacheLife("hours");
  cacheTag("portfolio");
  return apiGet("/portfolio", z.array(portfolioItemSchema));
}

/** Newest approved customer reviews (Admin → Reviews) for the home page. */
export async function getLatestReviews() {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews");
  return apiGet("/reviews?limit=6", z.array(publicReviewSchema));
}
