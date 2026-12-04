import { z } from "zod";

import { apiGet, apiSend, toQuery } from "@/lib/api/client";
import { paginated } from "@/lib/api/schemas";

/** Admin → Orders API. Money: INR paise (`…Paise`) and the customer's paid currency (minor units). */

export const ORDER_STATUSES = [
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
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const adminOrderRowSchema = z.object({
  id: z.string(),
  number: z.string(),
  placedAt: z.string(),
  status: z.enum(ORDER_STATUSES),
  email: z.string(),
  customer: z.string().nullable(),
  country: z.string().nullable(),
  itemCount: z.number(),
  totalPaise: z.number(),
  currency: z.string(),
  totalDisplay: z.number(),
});
export type AdminOrderRow = z.infer<typeof adminOrderRowSchema>;

const snapshotSchema = z
  .object({
    name: z.string(),
    sku: z.string().optional(),
    slug: z.string().optional(),
    image: z.string().nullable().optional(),
    metal: z.object({ name: z.string() }).optional(),
    stone: z.object({ carat: z.number(), type: z.string() }).nullable().optional(),
    ringSize: z.number().nullable().optional(),
    unitPrice: z.number().optional(),
  })
  .loose();

export const adminOrderSchema = z.object({
  id: z.string(),
  number: z.string(),
  status: z.enum(ORDER_STATUSES),
  email: z.string(),
  phone: z.string().nullable(),
  currency: z.string(),
  fxRate: z.number(),
  subtotalPaise: z.number(),
  shippingPaise: z.number(),
  taxPaise: z.number(),
  totalPaise: z.number(),
  totalDisplay: z.number(),
  shippingMethod: z.string().nullable(),
  shippingAddress: z
    .object({
      name: z.string().optional(),
      phone: z.string().nullable().optional(),
      line1: z.string().optional(),
      line2: z.string().nullable().optional(),
      city: z.string().optional(),
      state: z.string().nullable().optional(),
      postalCode: z.string().optional(),
      country: z.string().optional(),
    })
    .loose(),
  placedAt: z.string(),
  items: z.array(
    z.object({
      id: z.string(),
      productId: z.string().nullable(),
      qty: z.number(),
      unitPricePaise: z.number(),
      productSnapshot: snapshotSchema,
    }),
  ),
  payments: z.array(
    z.object({
      id: z.string(),
      provider: z.string(),
      providerRef: z.string(),
      amount: z.number(),
      currency: z.string(),
      status: z.string(),
      createdAt: z.string(),
      captureId: z.string().nullable(),
      payerEmail: z.string().nullable(),
    }),
  ),
  shipments: z.array(
    z.object({
      id: z.string(),
      carrier: z.string(),
      trackingNo: z.string(),
      trackingUrl: z.string().nullable(),
      shippedAt: z.string().nullable(),
    }),
  ),
  statusHistory: z.array(
    z.object({
      id: z.string(),
      from: z.enum(ORDER_STATUSES).nullable(),
      to: z.enum(ORDER_STATUSES),
      note: z.string().nullable(),
      createdAt: z.string(),
      byUser: z.object({ name: z.string().nullable(), email: z.string().nullable() }).nullable(),
    }),
  ),
  nextStatuses: z.array(z.enum(ORDER_STATUSES)),
});
export type AdminOrder = z.infer<typeof adminOrderSchema>;

export type OrderListParams = { search: string; status: OrderStatus | null; page: number };

const json = (method: string, body: unknown): RequestInit => ({
  method,
  body: JSON.stringify(body),
});

export const getAdminOrders = (params: OrderListParams) =>
  apiGet(`/admin/orders${toQuery({ ...params, pageSize: 20 })}`, paginated(adminOrderRowSchema));

export const getAdminOrder = (id: string) => apiGet(`/admin/orders/${id}`, adminOrderSchema);

export const updateOrderStatus = (id: string, status: OrderStatus, note?: string) =>
  apiSend(`/admin/orders/${id}/status`, adminOrderSchema, json("PATCH", { status, note }));

export const addShipment = (
  id: string,
  body: { carrier: string; trackingNo: string; trackingUrl?: string },
) => apiSend(`/admin/orders/${id}/shipments`, adminOrderSchema, json("POST", body));

/** "PENDING_PAYMENT" → "Pending payment" */
export const statusLabel = (status: OrderStatus) =>
  status.charAt(0) + status.slice(1).toLowerCase().replaceAll("_", " ");
