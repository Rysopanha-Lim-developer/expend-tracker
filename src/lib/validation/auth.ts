import { z } from "zod";
import { USERNAME_MAX, USERNAME_MIN } from "./constants";

export const passwordSchema = z.string().regex(/^\d{6}$/, "Password must be exactly six digits");
// Normalize before validating: z.email() checks the raw string before any trim on the same schema.
export const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(USERNAME_MIN)
  .max(USERNAME_MAX)
  .regex(/^[a-z0-9_]+$/, "Username may contain lowercase letters, numbers, and underscores");

export const registerSchema = z.strictObject({
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
}).strict();

export const loginSchema = z.strictObject({
  email: emailSchema,
  password: passwordSchema,
}).strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
