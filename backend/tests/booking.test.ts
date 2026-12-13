import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { adminHeader, authHeader, createEvent, createTestContext, NOW, type TestContext } from "./helpers";

let ctx: TestContext;
let admin: { Authorization: string };
let user: { Authorization: string };

beforeEach(async () => {
  ctx = createTestContext();
  admin = await adminHeader(ctx);
  user = await authHeader(ctx);
});
afterEach(() => ctx.cleanup());

const book = (eventId: number, body: object, as = user) =>
  ctx.api().post(`/api/events/${eventId}/book`).set(as).send(body);
const seats = (eventId: number) =>
  (ctx.db.prepare("SELECT seats_available AS n FROM events WHERE id = ?").get(eventId) as { n: number }).n;

describe("POST /api/events/:id/book", () => {
  it("records the booking and reduces the seats available", async () => {
    const event = await createEvent(ctx, admin, { price: 499.99, seatsAvailable: 10 });

    const res = await book(event.id, { tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      id: expect.any(Number),
      tickets: 3,
      totalPrice: 1499.97,
      status: "confirmed",
      bookedAt: NOW.toISOString(),
      event: { id: event.id, name: event.name },
    });
    expect(seats(event.id)).toBe(7);
  });

  it("keeps the price paid even if the event price changes later", async () => {
    const event = await createEvent(ctx, admin, { price: 100 });
    await book(event.id, { tickets: 2 });
    await ctx.api().put(`/api/events/${event.id}`).set(admin).send({ price: 999 });

    const row = ctx.db.prepare("SELECT total_price_cents AS total, user_id AS userId FROM bookings").get();

    expect(row).toEqual({ total: 20_000, userId: expect.any(Number) });
  });

  it("can sell the last seat, but no more", async () => {
    const event = await createEvent(ctx, admin, { seatsAvailable: 2 });

    expect((await book(event.id, { tickets: 2 })).status).toBe(201);
    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({ code: "NOT_ENOUGH_SEATS" });
    expect(seats(event.id)).toBe(0);
  });

  it.each([{ tickets: 0 }, { tickets: -1 }, { tickets: 1.5 }, { tickets: "2" }, { tickets: null }, {}])(
    "rejects %j without touching the seats",
    async (body) => {
      const event = await createEvent(ctx, admin, { seatsAvailable: 5 });

      const res = await book(event.id, body);

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain("tickets");
      expect(seats(event.id)).toBe(5);
    },
  );

  it("rejects more tickets than are available without touching the seats", async () => {
    const event = await createEvent(ctx, admin, { seatsAvailable: 5 });

    const res = await book(event.id, { tickets: 6 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toContain("5");
    expect(seats(event.id)).toBe(5);
  });

  it.each([
    ["has already passed", 1],
    ["is starting this very instant", 0],
  ])("refuses an event whose start %s", async (_label, msAfterStart) => {
    const event = await createEvent(ctx, admin, { seatsAvailable: 5 });
    ctx.setNow(new Date(Date.parse(event.startsAt) + msAfterStart));

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EVENT_STARTED");
    expect(seats(event.id)).toBe(5);
  });

  it("returns 404 for an unknown event", async () => {
    expect((await book(404, { tickets: 1 })).status).toBe(404);
  });

  it("requires authentication", async () => {
    const res = await ctx.api().post("/api/events/1/book").send({ tickets: 1 });

    expect(res.status).toBe(401);
  });
});
