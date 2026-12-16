import { z } from "zod";

import { authUserSchema } from "@/lib/api/schemas";
import { apiFetch, apiGet, apiSend } from "@/lib/api/client";
import { uploadSignedFile } from "@/lib/api/uploads";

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

export const cadStatusSchema = z.enum(["PENDING", "APPROVED", "CHANGES_REQUESTED"]);

export const cadDesignSchema = z.object({
  id: z.string(),
  version: z.number(),
  status: cadStatusSchema,
  files: z.array(z.object({ url: z.string(), name: z.string(), kind: z.enum(["IMAGE", "PDF"]) })),
  customerComment: z.string().nullable(),
  createdAt: z.string(),
  approvedAt: z.string().nullable(),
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
      id: z.string(),
      name: z.string(),
      slug: z.string().nullable(),
      image: z.string().nullable(),
      qty: z.number(),
      unitPrice: z.number(),
      details: z.string(),
      review: z
        .object({ status: z.enum(["PENDING", "APPROVED", "REJECTED"]), rating: z.number() })
        .nullable(),
      canReview: z.boolean(),
      /** CAD design versions, oldest first. */
      cad: z.array(cadDesignSchema),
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
export type AccountOrderItem = AccountOrder["items"][number];
export type CadDesign = z.infer<typeof cadDesignSchema>;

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

const orderPath = (number: string) => `/account/orders/${encodeURIComponent(number)}`;

/** One review photo, uploaded straight to Cloudinary (signed by the BE). */
export const uploadReviewPhoto = (file: File) =>
  uploadSignedFile("/account/reviews/uploads/sign", file);

export type NewReview = {
  orderItemId: string;
  rating: number;
  title?: string;
  body: string;
  photos: string[];
};

/** Review of a delivered item; it shows on the site after the shop approves it. */
export const createReview = (number: string, review: NewReview) =>
  apiFetch<unknown>(
    `${orderPath(number)}/reviews`,
    json({ ...review, photos: review.photos.map((url) => ({ url })) }),
  );

export const approveCad = (number: string, cadId: string) =>
  apiFetch<void>(`${orderPath(number)}/cad/${encodeURIComponent(cadId)}/approve`, {
    method: "POST",
  });

export const requestCadChanges = (number: string, cadId: string, comment: string) =>
  apiFetch<void>(
    `${orderPath(number)}/cad/${encodeURIComponent(cadId)}/changes`,
    json({ comment }),
  );
