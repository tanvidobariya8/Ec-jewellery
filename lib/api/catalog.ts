import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";

import { apiGet, apiGetOrNull, toQuery } from "@/lib/api/client";
import {
  categorySchema,
  paginated,
  productDetailSchema,
  productListItemSchema,
  shapeSchema,
  styleSchema,
} from "@/lib/api/schemas";
import { SHAPES } from "@/lib/constants";
import type { ShopFilters } from "@/lib/search-params/shop";

/** Catalogue reads (BE `catalog` module). Cached on the server; revalidated hourly. */

export const PRODUCTS_PAGE_SIZE = 12;

export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return apiGet("/categories", z.array(categorySchema));
}

export async function getCategory(slug: string) {
  const categories = await getCategories();
  return categories.find((category) => category.slug === slug) ?? null;
}

export async function getShapes() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return apiGet("/shapes", z.array(shapeSchema));
}

export async function getStyles() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return apiGet("/styles", z.array(styleSchema));
}

export async function getProducts(filters: ShopFilters) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const query = toQuery({ ...filters, pageSize: PRODUCTS_PAGE_SIZE });
  return apiGet(`/products${query}`, paginated(productListItemSchema));
}

export async function getProduct(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("products", `product:${slug}`);
  return apiGetOrNull(`/products/${encodeURIComponent(slug)}`, productDetailSchema);
}

/** Home "Best sellers" row for one category (sub-categories included): best-seller-flagged first. */
export async function getBestSellers(category: string, limit = 8) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const query = toQuery({ category, sort: "best-sellers", pageSize: limit });
  const page = await apiGet(`/products${query}`, paginated(productListItemSchema));
  return page.items;
}

/** All active product slugs (for static params and the sitemap). */
export async function getProductSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const page = await apiGet("/products?pageSize=100", paginated(productListItemSchema));
  return page.items.map((product) => product.slug);
}

const styleTileSchema = z.object({
  slug: z.string(),
  name: z.string(),
  count: z.number(),
  image: z.object({ url: z.string(), alt: z.string() }).nullable(),
});
export type StyleTile = z.infer<typeof styleTileSchema>;

/**
 * "Shop rings by style" tiles for one stone type: each style with its ring count and that tab's
 * tile photo from Admin → Ring styles (or the first matching ring's photo), in that tab's order.
 * One BE call builds every tile (`GET /styles/tiles`).
 */
export async function getRingStyleTiles(stone: ShopFilters["stone"]): Promise<StyleTile[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog", "products");
  return apiGet(`/styles/tiles${toQuery({ category: "rings", stone })}`, z.array(styleTileSchema));
}

export type ShapeTile = {
  slug: string;
  name: string;
  image: string | null;
  description: string | null;
};

/**
 * "Shop ring by shape" tiles from Admin → Stone shapes (photo, blurb, order). Falls back to the
 * built-in list when the API is down or has no shapes yet.
 */
export async function getShapeTiles(): Promise<ShapeTile[]> {
  const shapes = await getShapes().catch(() => []);
  if (shapes.length === 0) return SHAPES;
  return shapes.map((shape) => ({
    slug: shape.slug,
    name: shape.name,
    image: shape.image ?? null,
    description: shape.description ?? null,
  }));
}
