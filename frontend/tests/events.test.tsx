import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { fakeApi } from "./fakeApi";
import { event, renderApp, user } from "./fixtures";

const list = (...events: ReturnType<typeof event>[]) => [200, { events }] as [number, unknown];
const card = async (name: string) => (await screen.findByRole("heading", { name })).closest("article")!;

describe("events dashboard", () => {
  it("shows each upcoming event with venue, price and seats", async () => {
    fakeApi({ "GET /api/events": list(event()) });
    renderApp("/", user);

    const rock = within(await card("Rock Night"));
    expect(rock.getByText("City Arena")).toBeInTheDocument();
    expect(rock.getByText("₹500")).toBeInTheDocument();
    expect(rock.getByText("10 seats left")).toBeInTheDocument();
  });

  it.each([
    ["sold out", event({ seatsAvailable: 0 }), /sold out/i],
    ["already started", event({ startsAt: new Date(Date.now() - 1000).toISOString() }), /started/i],
  ])("disables booking when the event is %s", async (_label, item, label) => {
    fakeApi({ "GET /api/events": list(item) });
    renderApp("/", user);

    expect(within(await card("Rock Night")).getByRole("button", { name: label })).toBeDisabled();
  });

  it("books the chosen number of tickets and refreshes the seats", async () => {
    let seats = 10;
    const calls = fakeApi({
      "GET /api/events": () => list(event({ seatsAvailable: seats })),
      "POST /api/events/1/book": () => {
        seats = 7;
        return [201, { booking: { tickets: 3, totalPrice: 1500 } }];
      },
    });
    renderApp("/", user);

    await userEvent.click(within(await card("Rock Night")).getByRole("button", { name: "Book" }));
    await userEvent.clear(screen.getByLabelText(/tickets/i));
    await userEvent.type(screen.getByLabelText(/tickets/i), "3");
    expect(screen.getByText("Total ₹1,500")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /confirm/i }));

    expect(await screen.findByRole("status")).toHaveTextContent("Booked 3 tickets for Rock Night");
    expect(calls.find((c) => c.method === "POST")?.body).toEqual({ tickets: 3 });
    expect(await screen.findByText("7 seats left")).toBeInTheDocument();
  });

  it("shows why a booking failed", async () => {
    fakeApi({
      "GET /api/events": list(event()),
      "POST /api/events/1/book": [409, { error: { message: "Only 1 seat(s) are available" } }],
    });
    renderApp("/", user);

    await userEvent.click(within(await card("Rock Night")).getByRole("button", { name: "Book" }));
    await userEvent.click(screen.getByRole("button", { name: /confirm/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Only 1 seat(s) are available");
  });

  it("searches with only the filled-in filters and can reset", async () => {
    const calls = fakeApi({
      "GET /api/events": list(event()),
      "GET /api/events/search": list(),
    });
    renderApp("/", user);
    await card("Rock Night");

    await userEvent.type(screen.getByLabelText("Name"), "jazz");
    await userEvent.selectOptions(screen.getByLabelText("Category"), "concert");
    await userEvent.type(screen.getByLabelText("Max price"), "900");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText(/no events match/i)).toBeInTheDocument();
    expect(calls.at(-1)?.path).toBe("/api/events/search?name=jazz&category=concert&maxPrice=900");

    await userEvent.click(screen.getByRole("button", { name: /clear/i }));
    expect(await card("Rock Night")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText("Name")).toHaveValue(""));
  });

  it("sends the date range as whole local days", async () => {
    const calls = fakeApi({ "GET /api/events": list(), "GET /api/events/search": list() });
    renderApp("/", user);

    await userEvent.type(screen.getByLabelText("From"), "2027-03-01");
    await userEvent.type(screen.getByLabelText("To"), "2027-03-02");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => expect(calls.at(-1)?.path).toContain("search"));
    const query = new URLSearchParams(calls.at(-1)!.path.split("?")[1]);
    expect(query.get("from")).toBe(new Date("2027-03-01T00:00:00").toISOString());
    expect(query.get("to")).toBe(new Date("2027-03-02T23:59:59.999").toISOString());
  });
});
