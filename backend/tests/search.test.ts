import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { adminHeader, authHeader, createEvent, createTestContext, type TestContext } from "./helpers";

let ctx: TestContext;
let user: { Authorization: string };

beforeEach(async () => {
  ctx = createTestContext();
  const admin = await adminHeader(ctx);
  user = await authHeader(ctx);
  await createEvent(ctx, admin, {
    code: "A", name: "Rock Night", venue: "City Arena", category: "concert",
    startsAt: "2027-02-10T18:00:00.000Z", price: 500,
  });
  await createEvent(ctx, admin, {
    code: "B", name: "DevConf 100%", venue: "Tech Park", category: "conference",
    startsAt: "2027-03-15T09:00:00.000Z", price: 1500,
  });
  await createEvent(ctx, admin, {
    code: "C", name: "Cup Final", venue: "National Stadium", category: "sports",
    startsAt: "2027-04-20T15:00:00.000Z", price: 900,
  });
  await createEvent(ctx, admin, {
    code: "OLD", name: "Rock Classics", venue: "City Arena", category: "concert",
    startsAt: "2026-11-01T18:00:00.000Z", price: 500,
  });
});
afterEach(() => ctx.cleanup());

const search = (query: Record<string, string>) => ctx.api().get("/api/events/search").query(query).set(user);
const codes = async (query: Record<string, string>) =>
  (await search(query)).body.events.map((e: { code: string }) => e.code);

describe("GET /api/events/search", () => {
  it.each([
    ["partial name, ignoring case", { name: "rock" }, ["A"]],
    ["partial venue", { venue: "stadium" }, ["C"]],
    ["category", { category: "conference" }, ["B"]],
    ["start of date range", { from: "2027-03-01" }, ["B", "C"]],
    ["end date, inclusive of that whole day", { to: "2027-03-15" }, ["A", "B"]],
    ["exact date-time bounds", { from: "2027-02-10T18:00:00Z", to: "2027-02-10T18:00:00Z" }, ["A"]],
    ["minimum price, inclusive", { minPrice: "900" }, ["B", "C"]],
    ["maximum price, inclusive", { maxPrice: "900" }, ["A", "C"]],
    ["combined filters", { minPrice: "600", to: "2027-03-31" }, ["B"]],
    ["no filters", {}, ["A", "B", "C"]],
    ["blank filters", { name: "", minPrice: "", from: "" }, ["A", "B", "C"]],
    ["literal % rather than a wildcard", { name: "%" }, ["B"]],
    ["quotes without breaking the query", { name: "' OR 1=1 --" }, []],
  ])("filters by %s", async (_label, query, expected) => {
    expect(await codes(query as Record<string, string>)).toEqual(expected);
  });

  it.each([
    ["a non-numeric price", { minPrice: "cheap" }],
    ["an inverted price range", { minPrice: "10", maxPrice: "5" }],
    ["an inverted date range", { from: "2027-04-01", to: "2027-03-01" }],
    ["an invalid date", { from: "2027-02-30" }],
    ["an unknown category", { category: "opera" }],
  ])("rejects %s", async (_label, query) => {
    expect((await search(query as Record<string, string>)).status).toBe(400);
  });
});
