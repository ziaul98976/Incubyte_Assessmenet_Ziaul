import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app";
import { openDatabase } from "../src/db/database";

export const NOW = new Date("2027-01-01T12:00:00.000Z");

/**
 * Builds an app backed by a throw-away SQLite *file* and a controllable clock,
 * so time-dependent rules can be tested deterministically.
 */
export function createTestContext() {
  const dir = mkdtempSync(join(tmpdir(), "tickets-"));
  const db = openDatabase(join(dir, "test.sqlite"));
  let current = NOW;
  const app = createApp({ db, jwtSecret: "test-secret", now: () => current });

  return {
    app,
    db,
    api: () => request(app),
    setNow: (date: Date) => {
      current = date;
    },
    cleanup: () => {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

export type TestContext = ReturnType<typeof createTestContext>;

/** Registers a user and returns an Authorization header for them. */
export async function authHeader(ctx: TestContext, email = "user@example.com") {
  const res = await ctx.api().post("/api/auth/register").send({ name: "Test User", email, password: "password123" });
  return { Authorization: `Bearer ${res.body.token}` };
}

/** Admins cannot self-register, so promote an account directly and log in again. */
export async function adminHeader(ctx: TestContext, email = "admin@example.com") {
  await authHeader(ctx, email);
  ctx.db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email);
  const res = await ctx.api().post("/api/auth/login").send({ email, password: "password123" });
  return { Authorization: `Bearer ${res.body.token}` };
}

export const sampleEvent = {
  code: "ROCK-01",
  name: "Rock Night",
  venue: "City Arena",
  category: "concert",
  startsAt: "2027-03-10T18:30:00.000Z",
  price: 499.5,
  seatsAvailable: 100,
};

export async function createEvent(
  ctx: TestContext,
  admin: { Authorization: string },
  overrides: Partial<typeof sampleEvent> = {},
) {
  const res = await ctx.api().post("/api/events").set(admin).send({ ...sampleEvent, ...overrides });
  if (res.status !== 201) throw new Error(`createEvent failed: ${JSON.stringify(res.body)}`);
  return res.body.event as typeof sampleEvent & { id: number };
}
