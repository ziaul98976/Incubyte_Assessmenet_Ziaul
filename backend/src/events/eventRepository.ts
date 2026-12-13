import type { Db } from "../db/database";
import type { Event, EventDetails, SearchFilters } from "./event";

// Money is stored as integer paise to avoid floating-point drift.
const COLUMNS = `id, code, name, venue, category, starts_at AS startsAt,
  price_cents / 100.0 AS price, seats_available AS seatsAvailable`;

const toCents = (amount: number | undefined) => (amount === undefined ? undefined : Math.round(amount * 100));

/** Builds a "contains" LIKE pattern, treating the user's % and _ literally. */
const contains = (term: string) => `%${term.replace(/[\\%_]/g, "\\$&")}%`;

const toRow = (e: EventDetails) => ({ ...e, priceCents: Math.round(e.price * 100) });

export class EventRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): Event | undefined {
    return this.db.prepare(`SELECT ${COLUMNS} FROM events WHERE id = ? AND deleted_at IS NULL`).get(id) as
      | Event
      | undefined;
  }

  findByCode(code: string): Event | undefined {
    return this.db.prepare(`SELECT ${COLUMNS} FROM events WHERE code = ? AND deleted_at IS NULL`).get(code) as
      | Event
      | undefined;
  }

  /** Events starting after `now` that match every supplied filter. */
  findUpcoming(now: string, filters: SearchFilters = {}): Event[] {
    const clauses = ["deleted_at IS NULL", "starts_at > @now"];
    const params: Record<string, string | number> = { now };
    const where = (clause: string, key: string, value: string | number | undefined) => {
      if (value === undefined || value === "") return;
      clauses.push(clause);
      params[key] = value;
    };

    where("name LIKE @name ESCAPE '\\'", "name", filters.name && contains(filters.name));
    where("venue LIKE @venue ESCAPE '\\'", "venue", filters.venue && contains(filters.venue));
    where("category = @category", "category", filters.category);
    where("starts_at >= @from", "from", filters.from);
    where("starts_at <= @to", "to", filters.to);
    where("price_cents >= @minCents", "minCents", toCents(filters.minPrice));
    where("price_cents <= @maxCents", "maxCents", toCents(filters.maxPrice));

    return this.db
      .prepare(`SELECT ${COLUMNS} FROM events WHERE ${clauses.join(" AND ")} ORDER BY starts_at, id`)
      .all(params) as Event[];
  }

  create(details: EventDetails): Event {
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO events (code, name, venue, category, starts_at, price_cents, seats_available)
         VALUES (@code, @name, @venue, @category, @startsAt, @priceCents, @seatsAvailable)`,
      )
      .run(toRow(details));
    return { id: Number(lastInsertRowid), ...details };
  }

  update(event: Event): void {
    this.db
      .prepare(
        `UPDATE events SET code = @code, name = @name, venue = @venue, category = @category,
           starts_at = @startsAt, price_cents = @priceCents, seats_available = @seatsAvailable
         WHERE id = @id`,
      )
      .run(toRow(event));
  }

  /** Relative change, so it composes safely with other writers. */
  adjustSeats(id: number, delta: number): void {
    this.db.prepare("UPDATE events SET seats_available = seats_available + ? WHERE id = ?").run(delta, id);
  }

  /** Soft delete, so historic booking records keep pointing at a real event. */
  softDelete(id: number, deletedAt: string): void {
    this.db.prepare("UPDATE events SET deleted_at = ? WHERE id = ?").run(deletedAt, id);
  }
}
