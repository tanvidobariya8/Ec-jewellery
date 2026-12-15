import { z } from "zod";

export const loginEmailSchema = z.object({
  email: z.email("Please enter a valid email").trim().toLowerCase(),
});

export const loginCodeSchema = z.object({
  code: z
    .string()
    .transform((value) => value.replace(/\s/g, ""))
    .pipe(z.string().regex(/^\d{6}$/, "Enter the 6-digit code from the email")),
});

export type LoginEmailValues = z.infer<typeof loginEmailSchema>;
export type LoginCodeInput = z.input<typeof loginCodeSchema>;
export type LoginCodeValues = z.output<typeof loginCodeSchema>;
