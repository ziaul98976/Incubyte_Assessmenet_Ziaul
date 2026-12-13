import jwt from "jsonwebtoken";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestContext, type TestContext } from "./helpers";

const alice = { name: "Alice", email: "alice@example.com", password: "password123" };

let ctx: TestContext;
beforeEach(() => (ctx = createTestContext()));
afterEach(() => ctx.cleanup());

describe("POST /api/auth/register", () => {
  it("creates a normal user and returns a token without exposing the password", async () => {
    const res = await ctx.api().post("/api/auth/register").send(alice);

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({ id: expect.any(Number), name: "Alice", email: alice.email, role: "user" });
    expect(res.body.token).toEqual(expect.any(String));
    expect(JSON.stringify(res.body)).not.toContain("password");
  });

  it("stores a hash rather than the plain password", async () => {
    await ctx.api().post("/api/auth/register").send(alice);

    const row = ctx.db.prepare("SELECT password_hash FROM users").get() as { password_hash: string };
    expect(row.password_hash).not.toBe(alice.password);
  });

  it("ignores any attempt to self-assign the admin role", async () => {
    const res = await ctx.api().post("/api/auth/register").send({ ...alice, role: "admin" });

    expect(res.body.user.role).toBe("user");
  });

  it("rejects a duplicate email regardless of letter case", async () => {
    await ctx.api().post("/api/auth/register").send(alice);

    const res = await ctx.api().post("/api/auth/register").send({ ...alice, email: "ALICE@example.com" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EMAIL_TAKEN");
  });

  it.each([
    ["missing name", { ...alice, name: " " }],
    ["invalid email", { ...alice, email: "nope" }],
    ["short password", { ...alice, password: "short" }],
  ])("rejects %s", async (_label, body) => {
    const res = await ctx.api().post("/api/auth/register").send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("answers malformed JSON with a 400, not a server error", async () => {
    const res = await ctx.api().post("/api/auth/register").set("Content-Type", "application/json").send("{oops");

    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await ctx.api().post("/api/auth/register").send(alice);
  });

  it("returns a signed JWT for valid credentials", async () => {
    const res = await ctx.api().post("/api/auth/login").send({ email: alice.email, password: alice.password });

    expect(res.status).toBe(200);
    expect(jwt.verify(res.body.token, "test-secret", { ignoreExpiration: true })).toMatchObject({ role: "user" });
  });

  it.each([
    ["wrong password", { email: alice.email, password: "wrong-password" }],
    ["unknown email", { email: "bob@example.com", password: "password123" }],
  ])("rejects a %s with the same generic error", async (_label, body) => {
    const res = await ctx.api().post("/api/auth/login").send(body);

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({ code: "INVALID_CREDENTIALS", message: "Invalid email or password" });
  });
});
