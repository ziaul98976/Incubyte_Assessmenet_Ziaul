import { z } from "zod";
import { CATEGORIES } from "./event";

const text = z.string().trim().min(1, "is required").max(200);

export const dateTime = z.iso
  .datetime({ offset: true, message: "must be an ISO 8601 date-time with a time zone" })
  .transform((value) => new Date(value).toISOString());

export const price = z
  .number()
  .nonnegative("cannot be negative")
  .max(10_000_000)
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, "can have at most 2 decimal places");

export const createEventSchema = z.object({
  code: text.toUpperCase(),
  name: text,
  venue: text,
  category: z.enum(CATEGORIES),
  startsAt: dateTime,
  price,
  seatsAvailable: z.int("must be a whole number").nonnegative("cannot be negative"),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, "Provide at least one field to update");
