import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App";
import type { Booking, EventItem, User } from "../src/types";

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

export const event = (overrides: Partial<EventItem> = {}): EventItem => ({
  id: 1,
  code: "ROCK-01",
  name: "Rock Night",
  venue: "City Arena",
  category: "concert",
  startsAt: inDays(30),
  price: 500,
  seatsAvailable: 10,
  ...overrides,
});

export const booking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 1,
  tickets: 2,
  totalPrice: 1000,
  bookedAt: inDays(-1),
  status: "confirmed",
  event: event(),
  ...overrides,
});

export const user: User = { id: 1, name: "Asha", email: "asha@example.com", role: "user" };
export const admin: User = { ...user, id: 2, name: "Ravi", role: "admin" };

/** Renders the whole app at a route, optionally already signed in. */
export function renderApp(path = "/", signedInAs?: User) {
  if (signedInAs) localStorage.setItem("session", JSON.stringify({ token: "tok", user: signedInAs }));
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
