import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { fakeApi } from "./fakeApi";
import { admin, event, renderApp, user } from "./fixtures";

const listing = { "GET /api/events": [200, { events: [event()] }] as [number, unknown] };

async function fill(label: string, value: string) {
  const input = screen.getByLabelText(label);
  await userEvent.clear(input);
  await userEvent.type(input, value);
}

describe("admin area", () => {
  it("is not available to normal users", async () => {
    fakeApi(listing);
    renderApp("/admin", user);

    expect(await screen.findByRole("heading", { name: /upcoming events/i })).toBeInTheDocument();
  });

  it("adds an event", async () => {
    const calls = fakeApi({ ...listing, "POST /api/events": [201, { event: event() }] });
    renderApp("/admin", admin);

    await userEvent.click(screen.getByRole("button", { name: /add event/i }));
    await fill("Event code", "NEW-1");
    await fill("Event name", "New Show");
    await fill("Venue", "Hall A");
    await userEvent.selectOptions(screen.getByLabelText("Category"), "theatre");
    await fill("Date and time", "2027-05-01T19:30");
    await fill("Ticket price", "250");
    await fill("Seats available", "80");
    await userEvent.click(screen.getByRole("button", { name: /save/i }));

    expect(await screen.findByRole("status")).toHaveTextContent("New Show added");
    expect(calls.find((c) => c.method === "POST")?.body).toEqual({
      code: "NEW-1",
      name: "New Show",
      venue: "Hall A",
      category: "theatre",
      startsAt: new Date("2027-05-01T19:30").toISOString(),
      price: 250,
      seatsAvailable: 80,
    });
  });

  it("shows a duplicate code error and keeps the form open", async () => {
    fakeApi({
      ...listing,
      "PUT /api/events/1": [409, { error: { message: "An event with code X already exists" } }],
    });
    renderApp("/admin", admin);

    await userEvent.click(await screen.findByRole("button", { name: /edit/i }));
    await userEvent.click(screen.getByRole("button", { name: /save/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("already exists");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("edits details without overwriting the live seat count", async () => {
    const calls = fakeApi({ ...listing, "PUT /api/events/1": [200, { event: event() }] });
    renderApp("/admin", admin);

    await userEvent.click(await screen.findByRole("button", { name: /edit/i }));
    expect(screen.queryByLabelText("Seats available")).not.toBeInTheDocument();
    await fill("Event name", "Renamed");
    await userEvent.click(screen.getByRole("button", { name: /save/i }));

    await screen.findByRole("status");
    const body = calls.find((c) => c.method === "PUT")?.body;
    expect(body.name).toBe("Renamed");
    expect(body).not.toHaveProperty("seatsAvailable");
  });

  it("adds seats", async () => {
    const calls = fakeApi({ ...listing, "POST /api/events/1/add-seats": [200, { event: event() }] });
    renderApp("/admin", admin);

    await userEvent.click(await screen.findByRole("button", { name: /add seats/i }));
    await fill("Seats to add", "50");
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /add/i }));

    expect(await screen.findByRole("status")).toHaveTextContent("50 seats added");
    expect(calls.find((c) => c.method === "POST")?.body).toEqual({ seats: 50 });
  });

  it("deletes after confirmation and reports a refusal", async () => {
    const calls = fakeApi({
      ...listing,
      "DELETE /api/events/1": [409, { error: { message: "This event has active bookings" } }],
    });
    vi.stubGlobal("confirm", () => true);
    renderApp("/admin", admin);

    await userEvent.click(await screen.findByRole("button", { name: /delete/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("active bookings");
    expect(calls.some((c) => c.method === "DELETE")).toBe(true);
  });
});
