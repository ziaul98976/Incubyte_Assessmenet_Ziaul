import type { Category } from "../events/event";

export type BookingStatus = "confirmed" | "cancelled";

export interface Booking {
  id: number;
  userId: number;
  tickets: number;
  /** Ticket price at the time of booking multiplied by the number of tickets. */
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
  event: {
    id: number;
    code: string;
    name: string;
    venue: string;
    category: Category;
    startsAt: string;
  };
}
