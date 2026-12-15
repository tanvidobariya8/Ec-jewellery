import { z } from "zod";

/** Mirrors the BE DTO (`be/src/modules/custom-inquiries/dto/custom-inquiry.dto.ts`). */
export const customInquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.email("Please enter a valid email"),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  jewelleryType: z.string(),
  metal: z.string(),
  stone: z.string().trim().max(120),
  budget: z.string().trim().max(60),
  notes: z
    .string()
    .trim()
    .min(10, "Please describe your idea in at least 10 characters")
    .max(3000, "Please keep it under 3,000 characters"),
});

export type CustomInquiryValues = z.infer<typeof customInquirySchema>;
