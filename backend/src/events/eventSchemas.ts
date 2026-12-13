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

export const addSeatsSchema = z.object({
  seats: z.int("must be a whole number").min(1, "must be at least 1").max(1_000_000),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, "Provide at least one field to update");

/** A bare date means the whole (UTC) day: its first or last instant depending on the bound. */
const bound = (time: string) =>
  z.union([z.iso.date().transform((day) => `${day}T${time}Z`), dateTime], {
    error: "must be a date (YYYY-MM-DD) or ISO 8601 date-time",
  });

const queryPrice = z.coerce.number("must be a number").nonnegative("cannot be negative");

export const searchSchema = z
  .preprocess(
    // HTML forms send untouched inputs as empty strings; treat those as absent.
    (query) => Object.fromEntries(Object.entries(query as object).filter(([, value]) => value !== "")),
    z.object({
      name: z.string().trim().optional(),
      venue: z.string().trim().optional(),
      category: z.enum(CATEGORIES).optional(),
      from: bound("00:00:00.000").optional(),
      to: bound("23:59:59.999").optional(),
      minPrice: queryPrice.optional(),
      maxPrice: queryPrice.optional(),
    }),
  )
  .refine((q) => !q.from || !q.to || q.from <= q.to, "from must not be after to")
  .refine(
    (q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice,
    "minPrice must not exceed maxPrice",
  );
