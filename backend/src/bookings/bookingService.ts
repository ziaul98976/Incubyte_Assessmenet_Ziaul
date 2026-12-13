import type { Db } from "../db/database";
import { AppError } from "../errors/AppError";
import { hasStarted } from "../events/event";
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
        const now = this.now();

        if (hasStarted(event, now)) {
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
          bookedAt: now.toISOString(),
        });
        return this.bookings.findById(id)!;
      })
      .immediate(); // take the write lock before reading the seat count
  }

  listForUser(userId: number): Booking[] {
    return this.bookings.findByUser(userId);
  }

  cancel(userId: number, bookingId: number): Booking {
    return this.db
      .transaction(() => {
        const booking = this.bookings.findById(bookingId);
        if (!booking) throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found");
        if (booking.userId !== userId) {
          throw new AppError(403, "FORBIDDEN", "You can only cancel your own bookings");
        }
        if (booking.status === "cancelled") {
          throw new AppError(409, "ALREADY_CANCELLED", "This booking is already cancelled");
        }
        if (hasStarted(booking.event, this.now())) {
          throw new AppError(409, "EVENT_STARTED", "Bookings cannot be cancelled once the event has started");
        }

        this.bookings.markCancelled(bookingId);
        this.seats.adjustSeats(booking.event.id, booking.tickets);
        return { ...booking, status: "cancelled" as const };
      })
      .immediate();
  }
}
