import jwt from "jsonwebtoken";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  adminHeader,
  authHeader,
  createEvent,
  createTestContext,
  sampleEvent,
  type TestContext,
} from "./helpers";

let ctx: TestContext;
let admin: { Authorization: string };
let user: { Authorization: string };

beforeEach(async () => {
  ctx = createTestContext();
  admin = await adminHeader(ctx);
  user = await authHeader(ctx);
});
afterEach(() => ctx.cleanup());

describe("authentication and authorisation", () => {
  it("rejects requests without a token", async () => {
    const res = await ctx.api().get("/api/events");

    expect(res.status).toBe(401);
  });

  it("rejects a token signed with another secret", async () => {
    const forged = jwt.sign({ role: "admin" }, "other-secret", { subject: "1" });

    const res = await ctx.api().get("/api/events").set({ Authorization: `Bearer ${forged}` });

    expect(res.status).toBe(401);
  });

  it.each([
    ["post", "/api/events"],
    ["put", "/api/events/1"],
    ["delete", "/api/events/1"],
  ] as const)("forbids a normal user from %s %s", async (method, path) => {
    const res = await ctx.api()[method](path).set(user).send(sampleEvent);

    expect(res.status).toBe(403);
  });
});

describe("POST /api/events", () => {
  it("creates an event with a unique id", async () => {
    const res = await ctx.api().post("/api/events").set(admin).send(sampleEvent);

    expect(res.status).toBe(201);
    expect(res.body.event).toEqual({ id: expect.any(Number), ...sampleEvent });
  });

  it.each(["ROCK-01", "rock-01", "  Rock-01 "])("rejects the duplicate code %j", async (code) => {
    await createEvent(ctx, admin);

    const res = await ctx.api().post("/api/events").set(admin).send({ ...sampleEvent, code });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({ code: "DUPLICATE_EVENT_CODE" });
    expect(res.body.error.message).toContain("ROCK-01");
  });

  it.each([
    ["an empty name", { name: "" }],
    ["an unknown category", { category: "opera" }],
    ["an unparseable date", { startsAt: "next friday" }],
    ["a negative price", { price: -1 }],
    ["a price with fractions of a paisa", { price: 10.999 }],
    ["negative seats", { seatsAvailable: -5 }],
    ["fractional seats", { seatsAvailable: 1.5 }],
  ])("rejects %s", async (_label, override) => {
    const res = await ctx.api().post("/api/events").set(admin).send({ ...sampleEvent, ...override });

    expect(res.status).toBe(400);
  });
});

describe("GET /api/events", () => {
  it("lists only upcoming events, soonest first", async () => {
    await createEvent(ctx, admin, { code: "LATE", startsAt: "2027-05-01T10:00:00.000Z" });
    await createEvent(ctx, admin, { code: "SOON", startsAt: "2027-02-01T10:00:00.000Z" });
    await createEvent(ctx, admin, { code: "GONE", startsAt: "2026-12-01T10:00:00.000Z" });

    const res = await ctx.api().get("/api/events").set(user);

    expect(res.status).toBe(200);
    expect(res.body.events.map((e: { code: string }) => e.code)).toEqual(["SOON", "LATE"]);
  });
});

describe("PUT /api/events/:id", () => {
  it("updates only the supplied fields", async () => {
    const event = await createEvent(ctx, admin);

    const res = await ctx.api().put(`/api/events/${event.id}`).set(admin).send({ name: "Jazz Night", price: 250 });

    expect(res.status).toBe(200);
    expect(res.body.event).toEqual({ ...event, name: "Jazz Night", price: 250 });
  });

  it("allows an event to keep its own code", async () => {
    const event = await createEvent(ctx, admin);

    const res = await ctx.api().put(`/api/events/${event.id}`).set(admin).send(sampleEvent);

    expect(res.status).toBe(200);
  });

  it("rejects another event's code and leaves the event unchanged", async () => {
    await createEvent(ctx, admin, { code: "TAKEN" });
    const event = await createEvent(ctx, admin);

    const res = await ctx.api().put(`/api/events/${event.id}`).set(admin).send({ code: "taken" });

    expect(res.status).toBe(409);
    const list = await ctx.api().get("/api/events").set(user);
    expect(list.body.events.map((e: { code: string }) => e.code).sort()).toEqual(["ROCK-01", "TAKEN"]);
  });

  it("rejects an empty update", async () => {
    const event = await createEvent(ctx, admin);

    const res = await ctx.api().put(`/api/events/${event.id}`).set(admin).send({});

    expect(res.status).toBe(400);
  });

  it.each(["999", "abc"])("returns 404 for unknown id %s", async (id) => {
    const res = await ctx.api().put(`/api/events/${id}`).set(admin).send({ name: "X" });

    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/events/:id", () => {
  it("removes the event and frees its code", async () => {
    const event = await createEvent(ctx, admin);

    const res = await ctx.api().delete(`/api/events/${event.id}`).set(admin);

    expect(res.status).toBe(204);
    expect((await ctx.api().get("/api/events").set(user)).body.events).toEqual([]);
    await createEvent(ctx, admin);
  });

  it("returns 404 when deleting twice", async () => {
    const event = await createEvent(ctx, admin);
    await ctx.api().delete(`/api/events/${event.id}`).set(admin);

    const res = await ctx.api().delete(`/api/events/${event.id}`).set(admin);

    expect(res.status).toBe(404);
  });
});
