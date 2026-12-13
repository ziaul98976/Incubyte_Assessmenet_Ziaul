import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { adminHeader, authHeader, createEvent, createTestContext, type TestContext } from "./helpers";

let ctx: TestContext;
let admin: { Authorization: string };
let user: { Authorization: string };
let other: { Authorization: string };
let event: Awaited<ReturnType<typeof createEvent>>;

beforeEach(async () => {
  ctx = createTestContext();
  admin = await adminHeader(ctx);
  user = await authHeader(ctx);
  other = await authHeader(ctx, "other@example.com");
  event = await createEvent(ctx, admin, { seatsAvailable: 10 });
});
afterEach(() => ctx.cleanup());

const book = async (tickets: number, as = user) =>
  (await ctx.api().post(`/api/events/${event.id}/book`).set(as).send({ tickets })).body.booking;
const cancel = (bookingId: number | string, as = user) =>
  ctx.api().post(`/api/bookings/${bookingId}/cancel`).set(as);
const mine = async (as = user) => (await ctx.api().get("/api/bookings/me").set(as)).body.bookings;
const seats = async () => (await ctx.api().get("/api/events").set(user)).body.events[0].seatsAvailable;

describe("GET /api/bookings/me", () => {
  it("returns only the caller's bookings, newest first", async () => {
    const first = await book(1);
    await book(5, other);
    const second = await book(2);

    expect((await mine()).map((b: { id: number }) => b.id)).toEqual([second.id, first.id]);
  });

  it("requires authentication", async () => {
    expect((await ctx.api().get("/api/bookings/me")).status).toBe(401);
  });
});

describe("POST /api/bookings/:id/cancel", () => {
  it("marks the booking cancelled and returns its seats", async () => {
    const booking = await book(4);

    const res = await cancel(booking.id);

    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe("cancelled");
    expect(await seats()).toBe(10);
  });

  it("cannot be done twice", async () => {
    const booking = await book(4);
    await book(2, other);
    await cancel(booking.id);

    const res = await cancel(booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("ALREADY_CANCELLED");
    expect(await seats()).toBe(8);
  });

  it.each([
    ["another user", () => other],
    ["an admin who did not make it", () => admin],
  ])("is forbidden for %s", async (_label, who) => {
    const booking = await book(4);

    const res = await cancel(booking.id, who());

    expect(res.status).toBe(403);
    expect((await mine())[0].status).toBe("confirmed");
    expect(await seats()).toBe(6);
  });

  it("is refused once the event has started", async () => {
    const booking = await book(4);
    ctx.setNow(new Date(event.startsAt));

    const res = await cancel(booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EVENT_STARTED");
    expect((await mine())[0].status).toBe("confirmed");
  });

  it.each(["999", "abc"])("returns 404 for unknown booking %s", async (id) => {
    expect((await cancel(id)).status).toBe(404);
  });
});

describe("deleting an event that has bookings", () => {
  const remove = () => ctx.api().delete(`/api/events/${event.id}`).set(admin);

  it("is refused while ticket holders still expect to attend", async () => {
    await book(1);

    const res = await remove();

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EVENT_HAS_BOOKINGS");
  });

  it("is allowed once all bookings are cancelled, keeping the history", async () => {
    const booking = await book(1);
    await cancel(booking.id);

    expect((await remove()).status).toBe(204);
    expect((await mine())[0].event.name).toBe(event.name);
  });

  it("is allowed after the event has taken place", async () => {
    await book(1);
    ctx.setNow(new Date("2027-04-01T00:00:00.000Z"));

    expect((await remove()).status).toBe(204);
  });
});
