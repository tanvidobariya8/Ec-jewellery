import { z } from "zod";

/** Checkout form (delivery details). The BE validates the same rules again. */
export const checkoutSchema = z.object({
  email: z.email("Please enter a valid email"),
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{6,20}$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  line1: z.string().trim().min(2, "Please enter your street and house number").max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1, "Please enter your city").max(100),
  state: z.string().trim().max(100).optional(),
  postalCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9 -]{2,12}$/, "Please enter a valid postal code"),
  country: z.string().regex(/^[A-Z]{2}$/),
  shippingMethod: z.enum(["economy", "express"]),
  acceptTerms: z.literal(true, { error: "Please accept the terms to place your order" }),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;
