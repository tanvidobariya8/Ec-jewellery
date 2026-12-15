import { z } from "zod";

import { apiGet, apiSend } from "@/lib/api/client";

/**
 * Shop API (client-side, React Query): price context, bag and PayPal checkout.
 * The BE recomputes every price; amounts here are minor units (cents) of `currency`.
 */

export const SHOP_CURRENCIES = ["EUR", "USD", "GBP"] as const;
export type ShopCurrency = (typeof SHOP_CURRENCIES)[number];
/** The bag can also be shown in INR; payment is always in a shop currency. */
export const CART_CURRENCIES = ["INR", ...SHOP_CURRENCIES] as const;
export type CartCurrency = (typeof CART_CURRENCIES)[number];

export const pricingContextSchema = z.object({
  country: z.string(),
  countries: z.array(z.string()),
  taxes: z.object({ gstPercent: z.number(), vatPercent: z.number(), dutyPercent: z.number() }),
  taxMultiplier: z.number(),
  defaultCurrency: z.enum(SHOP_CURRENCIES),
  currencies: z.array(z.object({ code: z.enum(SHOP_CURRENCIES), rateFromInr: z.number() })),
  shipping: z.array(
    z.object({
      method: z.enum(["economy", "express"]),
      priceInr: z.number(),
      price: z.number(),
      minDays: z.number(),
      maxDays: z.number(),
    }),
  ),
});
export type PricingContext = z.infer<typeof pricingContextSchema>;

const cartLineSchema = z.discriminatedUnion("available", [
  z.object({
    id: z.string(),
    available: z.literal(true),
    qty: z.number(),
    product: z.object({
      id: z.string(),
      sku: z.string(),
      slug: z.string(),
      name: z.string(),
      image: z.string().nullable(),
      hasRingSize: z.boolean(),
    }),
    metal: z.object({ code: z.string(), name: z.string() }),
    stone: z.object({ id: z.string(), carat: z.number(), type: z.string() }).nullable(),
    ringSize: z.number().nullable(),
    unitPrice: z.number(),
    compareAtPrice: z.number().nullable(),
    lineTotal: z.number(),
  }),
  z.object({ id: z.string(), available: z.literal(false), qty: z.number() }),
]);

export const cartSchema = z.object({
  country: z.string(),
  currency: z.enum(CART_CURRENCIES),
  itemCount: z.number(),
  subtotal: z.number(),
  /** Whole rupees, GST included (reference amount; payment is in `currency`) */
  subtotalInr: z.number(),
  items: z.array(cartLineSchema),
  shipping: z.array(
    z.object({
      method: z.enum(["economy", "express"]),
      price: z.number(),
      priceInr: z.number(),
      minDays: z.number(),
      maxDays: z.number(),
    }),
  ),
});
export type Cart = z.infer<typeof cartSchema>;
export type CartLine = Cart["items"][number];

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  body: body === undefined ? undefined : JSON.stringify(body),
});
const where = (country: string, currency: CartCurrency) =>
  `country=${encodeURIComponent(country)}&currency=${currency}`;

export const getPricingContext = (country: string) =>
  apiGet(`/pricing/context?country=${encodeURIComponent(country)}`, pricingContextSchema);

export const getCart = (country: string, currency: CartCurrency) =>
  apiGet(`/cart?${where(country, currency)}`, cartSchema);

export type AddToBagInput = {
  productId: string;
  metal: string;
  stoneId: string | null;
  ringSize: number | null;
  qty?: number;
};

export const addToBag = (input: AddToBagInput, country: string, currency: CartCurrency) =>
  apiSend(`/cart/items?${where(country, currency)}`, cartSchema, json("POST", input));

export const updateBagItem = (id: string, qty: number, country: string, currency: CartCurrency) =>
  apiSend(`/cart/items/${id}?${where(country, currency)}`, cartSchema, json("PATCH", { qty }));

export const removeBagItem = (id: string, country: string, currency: CartCurrency) =>
  apiSend(`/cart/items/${id}?${where(country, currency)}`, cartSchema, json("DELETE"));

/* ------------------------------ Checkout ----------------------------- */

export type CheckoutPayload = {
  email: string;
  name: string;
  phone?: string;
  address: {
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
  };
  shippingMethod: "economy" | "express";
  currency: ShopCurrency;
  acceptTerms: true;
};

export const createPayPalOrder = (payload: CheckoutPayload) =>
  apiSend(
    "/checkout/paypal/order",
    z.object({ orderNumber: z.string(), paypalOrderId: z.string() }),
    { ...json("POST", payload), signal: AbortSignal.timeout(45_000) },
  );

export const orderSummarySchema = z.object({
  number: z.string(),
  status: z.string(),
  email: z.string(),
  currency: z.enum(SHOP_CURRENCIES),
  /** Optional: summaries saved before these fields existed still parse. */
  subtotal: z.number().optional(),
  shipping: z.number().optional(),
  total: z.number(),
  shippingMethod: z.string().nullable(),
  items: z.array(
    z.object({
      name: z.string(),
      image: z.string().nullable(),
      qty: z.number(),
      unitPrice: z.number(),
    }),
  ),
});
export type OrderSummary = z.infer<typeof orderSummarySchema>;

export const capturePayPalOrder = (paypalOrderId: string) =>
  apiSend("/checkout/paypal/capture", orderSummarySchema, {
    ...json("POST", { paypalOrderId }),
    signal: AbortSignal.timeout(45_000),
  });
