import { AppError } from "../errors/AppError";

/** Route ids are positive integers; anything else cannot match a record. */
export function parseId(raw: unknown, resource: "Event" | "Booking"): number {
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new AppError(404, `${resource.toUpperCase()}_NOT_FOUND`, `${resource} not found`);
  }
  return id;
}
