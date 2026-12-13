import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadConfig } from "../src/config";
import { seedAdmin, seedSampleEvents } from "../src/db/seeding";
import { createTestContext, NOW, type TestContext } from "./helpers";

let ctx: TestContext;
beforeEach(() => (ctx = createTestContext()));
afterEach(() => ctx.cleanup());

const admin = { name: "Admin", email: "Admin@Example.com", password: "Admin@12345" };
const login = () => ctx.api().post("/api/auth/login").send({ email: admin.email, password: admin.password });

describe("seeding", () => {
  it("creates an admin who can log in, and is safe to repeat", async () => {
    await seedAdmin(ctx.db, admin);
    await seedAdmin(ctx.db, admin);

    expect((await login()).body.user.role).toBe("admin");
    expect(ctx.db.prepare("SELECT COUNT(*) AS n FROM users").get()).toEqual({ n: 1 });
  });

  it("takes over the address if someone else registered it first", async () => {
    await ctx.api().post("/api/auth/register").send({ ...admin, password: "squatter-pass" });

    await seedAdmin(ctx.db, admin);

    expect((await login()).status).toBe(200);
  });

  it("adds upcoming sample events only once", () => {
    seedSampleEvents(ctx.db, NOW);
    seedSampleEvents(ctx.db, NOW);

    const rows = ctx.db.prepare("SELECT starts_at AS startsAt FROM events").all() as { startsAt: string }[];
    expect(rows).toHaveLength(6);
    expect(rows.every((r) => r.startsAt > NOW.toISOString())).toBe(true);
  });
});

describe("loadConfig", () => {
  it("applies local defaults", () => {
    expect(loadConfig({})).toMatchObject({ port: 4000, databasePath: "data/tickets.sqlite" });
  });

  it("reads overrides", () => {
    expect(loadConfig({ PORT: "8080", JWT_SECRET: "s3cret" })).toMatchObject({ port: 8080, jwtSecret: "s3cret" });
  });

  it("refuses to run in production without a real secret", () => {
    expect(() => loadConfig({ NODE_ENV: "production" })).toThrow(/JWT_SECRET/);
  });
});
