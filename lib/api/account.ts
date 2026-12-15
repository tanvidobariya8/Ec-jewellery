import { z } from "zod";

import { authUserSchema } from "@/lib/api/schemas";
import { apiFetch, apiGet, apiSend } from "@/lib/api/client";

const currencySchema = z.enum(["INR", "EUR", "USD", "GBP"]);

export const orderStatusSchema = z.enum([
  "PENDING_PAYMENT",
  "PAID",
  "CAD_PENDING",
  "CAD_APPROVED",
  "IN_PRODUCTION",
  "QUALITY_CHECK",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "REFUNDED",
]);

export const accountOrderSummarySchema = z.object({
  number: z.string(),
  placedAt: z.string(),
  status: orderStatusSchema,
  currency: currencySchema,
  /** Minor units of `currency` */
  total: z.number(),
  itemCount: z.number(),
  items: z.array(z.object({ name: z.string(), image: z.string().nullable(), qty: z.number() })),
});

export const accountOrderSchema = z.object({
  number: z.string(),
  placedAt: z.string(),
  status: orderStatusSchema,
  email: z.string(),
  currency: currencySchema,
  subtotal: z.number(),
  shipping: z.number(),
  total: z.number(),
  shippingMethod: z.string().nullable(),
  shippingAddress: z.object({
    name: z.string(),
    phone: z.string().nullish(),
    line1: z.string(),
    line2: z.string().nullish(),
    city: z.string(),
    state: z.string().nullish(),
    postalCode: z.string(),
    country: z.string(),
  }),
  items: z.array(
    z.object({
      name: z.string(),
      slug: z.string().nullable(),
      image: z.string().nullable(),
      qty: z.number(),
      unitPrice: z.number(),
      details: z.string(),
    }),
  ),
  history: z.array(z.object({ status: orderStatusSchema, at: z.string() })),
  shipments: z.array(
    z.object({
      carrier: z.string(),
      trackingNo: z.string(),
      trackingUrl: z.string().nullable(),
      status: z.string(),
      shippedAt: z.string().nullable(),
      deliveredAt: z.string().nullable(),
    }),
  ),
});

export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type AccountOrderSummary = z.infer<typeof accountOrderSummarySchema>;
export type AccountOrder = z.infer<typeof accountOrderSchema>;

const json = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

/** Step 1: email a sign-in code. */
export const requestLoginCode = (email: string) => apiFetch<void>("/auth/code", json({ email }));

/** Step 2: the code signs the customer in (sets the session cookie). */
export const verifyLoginCode = (email: string, code: string) =>
  apiSend("/auth/code/verify", authUserSchema, json({ email, code }));

export const getMe = () => apiGet("/auth/me", authUserSchema);
export const signOut = () => apiFetch<void>("/auth/logout", { method: "POST" });

export const getAccountOrders = () => apiGet("/account/orders", z.array(accountOrderSummarySchema));

export const getAccountOrder = (number: string) =>
  apiGet(`/account/orders/${encodeURIComponent(number)}`, accountOrderSchema);

/** Direct link to the PDF receipt (the session cookie authorises the download). */
export const receiptUrl = (number: string) =>
  `${process.env.NEXT_PUBLIC_API_URL}/account/orders/${encodeURIComponent(number)}/receipt`;

/** What each status means for the customer. */
export const CUSTOMER_STATUS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Order confirmed",
  CAD_PENDING: "Design awaiting your approval",
  CAD_APPROVED: "Design approved",
  IN_PRODUCTION: "Being crafted",
  QUALITY_CHECK: "Quality check",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return requested",
  REFUNDED: "Refunded",
};
