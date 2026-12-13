import type { Db } from "../db/database";
import type { Booking, BookingStatus } from "./booking";

const SELECT = `
  SELECT b.id, b.user_id AS userId, b.tickets, b.total_price_cents / 100.0 AS totalPrice,
         b.booked_at AS bookedAt, b.status,
         e.id AS eventId, e.code, e.name, e.venue, e.category, e.starts_at AS startsAt
  FROM bookings b JOIN events e ON e.id = b.event_id`;

type Row = Omit<Booking, "event"> & Omit<Booking["event"], "id"> & { eventId: number };

const toBooking = ({ eventId, code, name, venue, category, startsAt, ...booking }: Row): Booking => ({
  ...booking,
  event: { id: eventId, code, name, venue, category, startsAt },
});

export interface NewBooking {
  userId: number;
  eventId: number;
  tickets: number;
  totalPriceCents: number;
  bookedAt: string;
}

export class BookingRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): Booking | undefined {
    const row = this.db.prepare(`${SELECT} WHERE b.id = ?`).get(id) as Row | undefined;
    return row && toBooking(row);
  }

  create(booking: NewBooking): number {
    const status: BookingStatus = "confirmed";
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, total_price_cents, booked_at, status)
         VALUES (@userId, @eventId, @tickets, @totalPriceCents, @bookedAt, @status)`,
      )
      .run({ ...booking, status });
    return Number(lastInsertRowid);
  }

  findByUser(userId: number): Booking[] {
    const rows = this.db.prepare(`${SELECT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`).all(userId);
    return (rows as Row[]).map(toBooking);
  }

  markCancelled(id: number): void {
    this.db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
  }

  hasConfirmedForEvent(eventId: number): boolean {
    return !!this.db.prepare("SELECT 1 FROM bookings WHERE event_id = ? AND status = 'confirmed'").get(eventId);
  }
}
