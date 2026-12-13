import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { adminHeader, authHeader, createEvent, createTestContext, type TestContext } from "./helpers";

let ctx: TestContext;
let admin: { Authorization: string };
let eventId: number;

beforeEach(async () => {
  ctx = createTestContext();
  admin = await adminHeader(ctx);
  eventId = (await createEvent(ctx, admin, { seatsAvailable: 10 })).id;
});
afterEach(() => ctx.cleanup());

const addSeats = (body: object, as = admin, id = eventId) =>
  ctx.api().post(`/api/events/${id}/add-seats`).set(as).send(body);

describe("POST /api/events/:id/add-seats", () => {
  it("increases the seats available", async () => {
    const res = await addSeats({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.event.seatsAvailable).toBe(60);
  });

  it.each([{ seats: 0 }, { seats: -5 }, { seats: 2.5 }, { seats: "10" }, {}])("rejects %j", async (body) => {
    expect((await addSeats(body)).status).toBe(400);
  });

  it("is forbidden for normal users", async () => {
    expect((await addSeats({ seats: 5 }, await authHeader(ctx))).status).toBe(403);
  });

  it("returns 404 for an unknown event", async () => {
    expect((await addSeats({ seats: 5 }, admin, 999)).status).toBe(404);
  });
});
