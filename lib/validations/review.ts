import { z } from "zod";

/** Mirrors the BE DTO (`be/src/modules/account/dto/account.dto.ts`). */
export const reviewSchema = z.object({
  rating: z.number().int().min(1, "Please choose a star rating").max(5),
  title: z.string().trim().max(120, "Please keep the title under 120 characters"),
  body: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters")
    .max(2000, "Please keep it under 2,000 characters"),
});
export type ReviewValues = z.infer<typeof reviewSchema>;

export const cadChangesSchema = z.object({
  comment: z
    .string()
    .trim()
    .min(5, "Please tell us what to change")
    .max(2000, "Please keep it under 2,000 characters"),
});
export type CadChangesValues = z.infer<typeof cadChangesSchema>;
