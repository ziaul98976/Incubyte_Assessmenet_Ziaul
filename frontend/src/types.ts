export const CATEGORIES = ["concert", "conference", "sports", "theatre", "other"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface User {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
}

export interface Session {
  token: string;
  user: User;
}

export interface EventItem {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export interface Booking {
  id: number;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: "confirmed" | "cancelled";
  event: Pick<EventItem, "id" | "code" | "name" | "venue" | "category" | "startsAt">;
}

export type EventInput = Omit<EventItem, "id">;
