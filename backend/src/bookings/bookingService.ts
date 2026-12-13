import type { Db } from "../db/database";
import { AppError } from "../errors/AppError";
import type { EventRepository } from "../events/eventRepository";
import type { EventService } from "../events/eventService";
import type { Booking } from "./booking";
import type { BookingRepository } from "./bookingRepository";

export class BookingService {
  constructor(
    private readonly db: Db,
    private readonly events: EventService,
    private readonly seats: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly now: () => Date,
  ) {}

  /** Reserves seats and records the booking atomically: both happen or neither does. */
  book(userId: number, eventId: number, tickets: number): Booking {
    return this.db
      .transaction(() => {
        const event = this.events.get(eventId);
        const now = this.now().toISOString();

        if (event.startsAt <= now) {
          throw new AppError(409, "EVENT_STARTED", "This event has already started and cannot be booked");
        }
        if (tickets > event.seatsAvailable) {
          throw new AppError(409, "NOT_ENOUGH_SEATS", `Only ${event.seatsAvailable} seat(s) are available`);
        }

        this.seats.adjustSeats(eventId, -tickets);
        const id = this.bookings.create({
          userId,
          eventId,
          tickets,
          totalPriceCents: Math.round(event.price * 100) * tickets,
          bookedAt: now,
        });
        return this.bookings.findById(id)!;
      })
      .immediate(); // take the write lock before reading the seat count
  }
}
