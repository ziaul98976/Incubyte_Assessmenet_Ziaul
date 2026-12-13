import { AppError } from "../errors/AppError";
import { hasStarted, type Event, type EventDetails, type SearchFilters } from "./event";
import type { EventRepository } from "./eventRepository";

/** The one thing event management needs to know about bookings. */
export interface ActiveBookingLookup {
  hasConfirmedForEvent(eventId: number): boolean;
}

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: ActiveBookingLookup,
    private readonly now: () => Date,
  ) {}

  get(id: number): Event {
    const event = this.events.findById(id);
    if (!event) throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
    return event;
  }

  listUpcoming(filters: SearchFilters = {}): Event[] {
    return this.events.findUpcoming(this.now().toISOString(), filters);
  }

  create(details: EventDetails): Event {
    this.assertCodeIsFree(details.code);
    return this.events.create(details);
  }

  update(id: number, changes: Partial<EventDetails>): Event {
    const updated = { ...this.get(id), ...changes };
    this.assertCodeIsFree(updated.code, id);
    this.events.update(updated);
    return updated;
  }

  addSeats(id: number, seats: number): Event {
    this.get(id);
    this.events.adjustSeats(id, seats);
    return this.get(id);
  }

  delete(id: number): void {
    const event = this.get(id);
    const now = this.now();
    if (!hasStarted(event, now) && this.bookings.hasConfirmedForEvent(id)) {
      throw new AppError(409, "EVENT_HAS_BOOKINGS", "This event has active bookings and cannot be deleted");
    }
    this.events.softDelete(id, now.toISOString());
  }

  private assertCodeIsFree(code: string, ownerId?: number): void {
    const existing = this.events.findByCode(code);
    if (existing && existing.id !== ownerId) {
      throw new AppError(409, "DUPLICATE_EVENT_CODE", `An event with code ${code} already exists`);
    }
  }
}
