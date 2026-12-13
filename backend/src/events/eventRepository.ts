import type { Db } from "../db/database";
import type { Event, EventDetails } from "./event";

// Money is stored as integer paise to avoid floating-point drift.
const COLUMNS = `id, code, name, venue, category, starts_at AS startsAt,
  price_cents / 100.0 AS price, seats_available AS seatsAvailable`;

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

  findUpcoming(now: string): Event[] {
    return this.db
      .prepare(`SELECT ${COLUMNS} FROM events WHERE deleted_at IS NULL AND starts_at > ? ORDER BY starts_at, id`)
      .all(now) as Event[];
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

  /** Soft delete, so historic booking records keep pointing at a real event. */
  softDelete(id: number, deletedAt: string): void {
    this.db.prepare("UPDATE events SET deleted_at = ? WHERE id = ?").run(deletedAt, id);
  }
}
