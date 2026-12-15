import { z } from "zod";
import { CATEGORIES, CURRENCIES, NOTE_MAX } from "./constants";

const calendarDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}, "Enter a real calendar date");

export const spentOnSchema = calendarDateSchema.refine((value) => value <= new Date().toISOString().slice(0, 10), "Date cannot be in the future");
const categorySchema = z.enum(CATEGORIES);
const currencySchema = z.enum(CURRENCIES);
const noteSchema = z.string().trim().max(NOTE_MAX).transform((value) => value || null).optional();

export const expenseInputSchema = z.object({
  category: categorySchema,
  amountMinor: z.number().int().positive().safe(),
  currency: currencySchema,
  note: noteSchema,
  spentOn: spentOnSchema,
}).strict();

export const expenseUpdateSchema = z.object({
  category: categorySchema.optional(),
  amountMinor: z.number().int().positive().safe().optional(),
  currency: currencySchema.optional(),
  note: noteSchema,
  spentOn: spentOnSchema.optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "At least one field is required");

export const expenseListQuerySchema = z.object({
  currency: currencySchema,
  from: calendarDateSchema.optional(),
  to: calendarDateSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
}).strict().refine((value) => !value.from || !value.to || value.from < value.to, {
  message: "from must be before to",
  path: ["from"],
});

export const idParamSchema = z.strictObject({ id: z.uuid() });
export type ExpenseInput = z.infer<typeof expenseInputSchema>;
export type ExpenseUpdate = z.infer<typeof expenseUpdateSchema>;
export type ExpenseListQuery = z.infer<typeof expenseListQuerySchema>;
