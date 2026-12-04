import { z } from "zod";

import { ORDER_STATUSES } from "@/lib/api/admin-orders";

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, { error: "Choose the next status" }),
  note: z.string().trim().max(500),
});
export type OrderStatusValues = z.infer<typeof orderStatusSchema>;

export const shipmentSchema = z.object({
  carrier: z.string().trim().min(2, "Enter the carrier, e.g. DHL Express").max(60),
  trackingNo: z.string().trim().min(3, "Enter the tracking number").max(60),
  trackingUrl: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "Must start with https://"),
});
export type ShipmentValues = z.infer<typeof shipmentSchema>;
