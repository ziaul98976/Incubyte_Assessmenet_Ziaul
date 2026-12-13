import type { z } from "zod";
import { AppError } from "../errors/AppError";

/** Parses untrusted input against a schema, raising a readable 400 on failure. */
export function parse<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;

  const details = result.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }));
  const message = details.map((d) => (d.field ? `${d.field}: ${d.message}` : d.message)).join("; ");
  throw new AppError(400, "VALIDATION_ERROR", message, details);
}
