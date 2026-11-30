import { z } from "zod";

import {
  CERTIFICATES,
  GENDERS,
  PRODUCT_STATUSES,
  PRODUCT_TYPES,
  type AdminCategory,
  type AdminStyle,
  type AdminShape,
  type AdminCollection,
  type AdminProduct,
  type Lookups,
  type StonePrice,
} from "@/lib/api/admin-schemas";
import { paiseToRupees, rupeesToPaise } from "@/lib/currency";

/**
 * Admin form schemas. Forms work in rupees; the BE stores paise — the
 * `to…Payload` helpers convert, and turn empty strings into null.
 */

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slugField = z
  .string()
  .trim()
  .refine((v) => v === "" || SLUG.test(v), "Lowercase letters, numbers and - only");
const optionalText = (max: number) => z.string().trim().max(max);
const httpsUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "Must start with https://");
const num = (message = "Enter a number") => z.number({ error: message });
const nullIfEmpty = (v: string) => (v.trim() === "" ? null : v.trim());

export const loginSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
});
export type LoginValues = z.infer<typeof loginSchema>;

/* ------------------------------ Categories ----------------------------- */

export const categorySchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(80),
  slug: slugField,
  description: optionalText(1000),
  parentId: z.string(),
  sort: num().int().min(0),
  image: httpsUrl,
});
export type CategoryValues = z.infer<typeof categorySchema>;

export const categoryDefaults = (c?: AdminCategory): CategoryValues => ({
  name: c?.name ?? "",
  slug: c?.slug ?? "",
  description: c?.description ?? "",
  parentId: c?.parentId ?? "",
  sort: c?.sort ?? 0,
  image: c?.image ?? "",
});

export const toCategoryPayload = (v: CategoryValues) => ({
  name: v.name,
  slug: v.slug || undefined,
  description: nullIfEmpty(v.description),
  parentId: nullIfEmpty(v.parentId),
  sort: v.sort,
  image: nullIfEmpty(v.image),
});
export type CategoryPayload = ReturnType<typeof toCategoryPayload>;

/* -------------------------------- Styles ------------------------------- */

/** Style and shape tiles also accept a photo stored in the site itself: `/images/<folder>/<file>`. */
const styleImage = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || /^https:\/\/\S+$/.test(v) || /^\/images\/[\w\-./]+$/.test(v),
    "Use https://… or /images/<folder>/<file name>",
  );

export const styleFormSchema = categorySchema
  .pick({ name: true, slug: true, sort: true })
  .extend({ image: styleImage, moissaniteImage: styleImage, moissaniteSort: num().int().min(0) });
export type StyleValues = z.infer<typeof styleFormSchema>;

export const styleDefaults = (s?: AdminStyle): StyleValues => ({
  name: s?.name ?? "",
  slug: s?.slug ?? "",
  sort: s?.sort ?? 0,
  image: s?.image ?? "",
  moissaniteImage: s?.moissaniteImage ?? "",
  moissaniteSort: s?.moissaniteSort ?? 0,
});

export const toStylePayload = (v: StyleValues) => ({
  name: v.name,
  slug: v.slug || undefined,
  sort: v.sort,
  image: nullIfEmpty(v.image),
  moissaniteImage: nullIfEmpty(v.moissaniteImage),
  moissaniteSort: v.moissaniteSort,
});
export type StylePayload = ReturnType<typeof toStylePayload>;

/* -------------------------------- Shapes ------------------------------- */

export const shapeFormSchema = categorySchema
  .pick({ name: true, slug: true, sort: true })
  .extend({ image: styleImage, description: optionalText(500) });
export type ShapeValues = z.infer<typeof shapeFormSchema>;

export const shapeDefaults = (s?: AdminShape): ShapeValues => ({
  name: s?.name ?? "",
  slug: s?.slug ?? "",
  sort: s?.sort ?? 0,
  image: s?.image ?? "",
  description: s?.description ?? "",
});

export const toShapePayload = (v: ShapeValues) => ({
  name: v.name,
  slug: v.slug || undefined,
  sort: v.sort,
  image: nullIfEmpty(v.image),
  description: nullIfEmpty(v.description),
});
export type ShapePayload = ReturnType<typeof toShapePayload>;

/* ------------------------------ Collections ---------------------------- */

export const collectionSchema = categorySchema.pick({ name: true, slug: true, description: true });
export type CollectionValues = z.infer<typeof collectionSchema>;

export const collectionDefaults = (c?: AdminCollection): CollectionValues => ({
  name: c?.name ?? "",
  slug: c?.slug ?? "",
  description: c?.description ?? "",
});

export const toCollectionPayload = (v: CollectionValues) => ({
  name: v.name,
  slug: v.slug || undefined,
  description: nullIfEmpty(v.description),
});
export type CollectionPayload = ReturnType<typeof toCollectionPayload>;

/* ----------------------------- Stone prices ---------------------------- */

export const stonePriceFormSchema = z
  .object({
    stoneTypeId: z.string().min(1, "Choose a stone"),
    shapeId: z.string(),
    caratFrom: num().min(0).max(100),
    caratTo: num().min(0.001).max(100),
    pricePerCaratRupees: num().min(0).max(10_000_000),
    certificate: z.enum(CERTIFICATES),
  })
  .refine((v) => v.caratTo > v.caratFrom, {
    path: ["caratTo"],
    message: "Must be greater than 'from'",
  });
export type StonePriceValues = z.infer<typeof stonePriceFormSchema>;

export const stonePriceDefaults = (p?: StonePrice): StonePriceValues => ({
  stoneTypeId: p?.stoneTypeId ?? "",
  shapeId: p?.shapeId ?? "",
  caratFrom: p?.caratFrom ?? 0,
  caratTo: p?.caratTo ?? 0.999,
  pricePerCaratRupees: p ? paiseToRupees(p.pricePerCaratPaise) : 0,
  certificate: p?.certificate ?? "NONE",
});

export const toStonePricePayload = (v: StonePriceValues) => ({
  stoneTypeId: v.stoneTypeId,
  shapeId: nullIfEmpty(v.shapeId),
  caratFrom: v.caratFrom,
  caratTo: v.caratTo,
  pricePerCaratPaise: rupeesToPaise(v.pricePerCaratRupees),
  certificate: v.certificate,
});
export type StonePricePayload = ReturnType<typeof toStonePricePayload>;

/* ------------------------------- Products ------------------------------ */

const stoneOptionSchema = z.object({
  id: z.string().optional(),
  stoneTypeId: z.string().min(1, "Choose a stone"),
  carat: num().min(0.001, "Above 0").max(100),
  stoneCount: num().int().min(1).max(500),
  isCenter: z.boolean(),
  isDefault: z.boolean(),
});

export const productFormSchema = z.object({
  sku: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9-]{2,40}$/, "2–40 letters, numbers or -"),
  name: z.string().trim().min(2, "At least 2 characters").max(120),
  slug: slugField,
  description: optionalText(5000),
  categoryId: z.string().min(1, "Choose a category"),
  collectionId: z.string(),
  type: z.enum(PRODUCT_TYPES),
  gender: z.enum(GENDERS),
  status: z.enum(PRODUCT_STATUSES),
  labourRupees: num().min(0).max(10_000_000),
  metalWeightG: num().min(0).max(9999),
  isCustomizable: z.boolean(),
  hasRingSize: z.boolean(),
  isFeatured: z.boolean(),
  isBestSeller: z.boolean(),
  seoTitle: optionalText(120),
  seoDescription: optionalText(320),
  shapeIds: z.array(z.string()),
  styleIds: z.array(z.string()),
  metalIds: z.array(z.string()),
  stones: z.array(stoneOptionSchema),
  dimensions: z.array(z.object({ key: z.string().trim(), value: z.string().trim().max(100) })),
});
export type ProductValues = z.infer<typeof productFormSchema>;

export const productDefaults = (p?: AdminProduct): ProductValues => ({
  sku: p?.sku ?? "",
  name: p?.name ?? "",
  slug: p?.slug ?? "",
  description: p?.description ?? "",
  categoryId: p?.categoryId ?? "",
  collectionId: p?.collectionId ?? "",
  type: p?.type ?? "RING",
  gender: p?.gender ?? "WOMEN",
  status: p?.status ?? "DRAFT",
  labourRupees: p ? paiseToRupees(p.baseLabourPaise) : 0,
  metalWeightG: p?.metalWeightG ?? 0,
  isCustomizable: p?.isCustomizable ?? true,
  hasRingSize: p?.hasRingSize ?? false,
  isFeatured: p?.isFeatured ?? false,
  isBestSeller: p?.isBestSeller ?? false,
  seoTitle: p?.seoTitle ?? "",
  seoDescription: p?.seoDescription ?? "",
  shapeIds: p?.shapeIds ?? [],
  styleIds: p?.styleIds ?? [],
  metalIds: p?.metalIds ?? [],
  stones: p?.stones ?? [],
  dimensions: Object.entries(p?.dimensions ?? {}).map(([key, value]) => ({ key, value })),
});

export function toProductPayload(v: ProductValues) {
  const { labourRupees, dimensions, collectionId, ...rest } = v;
  const dims = Object.fromEntries(
    dimensions.filter((d) => d.key && d.value).map((d) => [d.key, d.value]),
  );
  return {
    ...rest,
    slug: v.slug || undefined,
    description: nullIfEmpty(v.description),
    collectionId: nullIfEmpty(collectionId),
    seoTitle: nullIfEmpty(v.seoTitle),
    seoDescription: nullIfEmpty(v.seoDescription),
    baseLabourPaise: rupeesToPaise(labourRupees),
    dimensions: Object.keys(dims).length ? dims : null,
  };
}
export type ProductPayload = ReturnType<typeof toProductPayload>;

/* ----------------------------- Price table ---------------------------- */

/** Metal family of a metal: "14K" for 14K yellow/white/rose, else its code (PT950, AG925). */
export const metalGroupOf = (m: { code: string; karat?: number | null }) =>
  m.karat ? `${m.karat}K` : m.code;

const GROUP_ORDER = ["AG925", "10K", "14K", "18K", "PT950"];
const byGroupOrder = (a: string, b: string) =>
  (GROUP_ORDER.indexOf(a) + 1 || 99) - (GROUP_ORDER.indexOf(b) + 1 || 99) || a.localeCompare(b);

/** Whole rupees, or empty for "no price". */
const rupeesText = z
  .string()
  .trim()
  .refine((v) => v === "" || /^d{1,8}$/.test(v), "Whole rupees");

export const priceTableSchema = z.object({
  cells: z.array(
    z
      .object({
        metalGroup: z.string(),
        carat: z.number().nullable(),
        price: rupeesText,
        was: rupeesText,
        available: z.boolean(),
      })
      .refine((c) => c.was === "" || c.price !== "", {
        message: "Enter the price first",
        path: ["was"],
      })
      .refine((c) => c.was === "" || c.price === "" || Number(c.was) >= Number(c.price), {
        message: "Lower than the price",
        path: ["was"],
      }),
  ),
});
export type PriceTableValues = z.infer<typeof priceTableSchema>;

/**
 * Grid of metal families (from the product's metals) × centre-stone carats (from its stone
 * options), plus any rows already saved. A product without carat options has one row (null).
 */
export function priceTableLayout(product: AdminProduct, metals: Lookups["metals"]) {
  const selected = metals.filter((m) => product.metalIds.includes(m.id));
  const groups = [
    ...new Set([...selected.map(metalGroupOf), ...product.variants.map((v) => v.metalGroup)]),
  ].sort(byGroupOrder);
  const carats = [
    ...new Set([
      ...product.stones.filter((s) => s.isCenter).map((s) => s.carat),
      ...product.variants.flatMap((v) => (v.carat === null ? [] : [v.carat])),
    ]),
  ].sort((a, b) => a - b);
  const stoneCarats = new Set(product.stones.filter((s) => s.isCenter).map((s) => s.carat));
  return { groups, carats: carats.length ? carats : [null], stoneCarats };
}

export function priceTableDefaults(
  product: AdminProduct,
  layout: ReturnType<typeof priceTableLayout>,
): PriceTableValues {
  return {
    cells: layout.carats.flatMap((carat) =>
      layout.groups.map((metalGroup) => {
        const v = product.variants.find((x) => x.metalGroup === metalGroup && x.carat === carat);
        return {
          metalGroup,
          carat,
          price: v ? String(paiseToRupees(v.pricePaise)) : "",
          was: v?.compareAtPaise ? String(paiseToRupees(v.compareAtPaise)) : "",
          available: v?.available ?? true,
        };
      }),
    ),
  };
}

/** Default crossed-out price: 35% off, i.e. price ÷ 0.65 rounded up to ₹100. */
export const autoWasPrice = (price: number) => Math.ceil(price / 0.65 / 100) * 100;

export const toVariantsPayload = (v: PriceTableValues) =>
  v.cells
    .filter((c) => c.price !== "")
    .map((c) => ({
      metalGroup: c.metalGroup,
      carat: c.carat,
      pricePaise: rupeesToPaise(Number(c.price)),
      compareAtPaise: c.was === "" ? null : rupeesToPaise(Number(c.was)),
      available: c.available,
    }));
export type VariantPayload = ReturnType<typeof toVariantsPayload>[number];
