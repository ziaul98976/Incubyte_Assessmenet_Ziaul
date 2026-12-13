export const CATEGORIES = ["concert", "conference", "sports", "theatre", "other"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface EventDetails {
  code: string;
  name: string;
  venue: string;
  category: Category;
  /** ISO 8601 in UTC, so lexical order equals chronological order. */
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export interface Event extends EventDetails {
  id: number;
}

/** An event has started from its scheduled instant onwards. */
export const hasStarted = (event: Pick<EventDetails, "startsAt">, now: Date) => event.startsAt <= now.toISOString();

export interface SearchFilters {
  name?: string;
  venue?: string;
  category?: Category;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}
