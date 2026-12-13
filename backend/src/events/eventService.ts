import { AppError } from "../errors/AppError";
import type { Event, EventDetails, SearchFilters } from "./event";
import type { EventRepository } from "./eventRepository";

export class EventService {
  constructor(
    private readonly events: EventRepository,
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

  delete(id: number): void {
    this.get(id);
    this.events.softDelete(id, this.now().toISOString());
  }

  private assertCodeIsFree(code: string, ownerId?: number): void {
    const existing = this.events.findByCode(code);
    if (existing && existing.id !== ownerId) {
      throw new AppError(409, "DUPLICATE_EVENT_CODE", `An event with code ${code} already exists`);
    }
  }
}
