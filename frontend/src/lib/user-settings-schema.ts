import { z } from "zod";

export const userSettingsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Name is required")
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be 60 characters or fewer"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .max(254, "Email must be 254 characters or fewer")
    .email("Enter a valid email address"),
  productUpdates: z.boolean(),
});

export type UserSettingsValues = z.infer<typeof userSettingsSchema>;
