import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { fakeApi } from "./fakeApi";
import { booking, event, renderApp, user } from "./fixtures";

const past = event({ name: "Old Show", startsAt: new Date(Date.now() - 1000).toISOString() });
const rows = () => screen.findAllByRole("listitem");

describe("my bookings", () => {
  it("lists bookings and offers Cancel only where cancelling is still possible", async () => {
    fakeApi({
      "GET /api/bookings/me": [200, {
        bookings: [booking(), booking({ id: 2, status: "cancelled" }), booking({ id: 3, event: past })],
      }],
    });
    renderApp("/bookings", user);

    const [active, cancelled, finished] = await rows();
    expect(within(active).getByText("₹1,000")).toBeInTheDocument();
    expect(within(active).getByRole("button", { name: /cancel/i })).toBeInTheDocument();
    expect(within(cancelled).getByText("Cancelled")).toBeInTheDocument();
    expect(within(cancelled).queryByRole("button")).not.toBeInTheDocument();
    expect(within(finished).queryByRole("button")).not.toBeInTheDocument();
  });

  it("cancels after confirmation and refreshes the list", async () => {
    let status: "confirmed" | "cancelled" = "confirmed";
    const calls = fakeApi({
      "GET /api/bookings/me": () => [200, { bookings: [booking({ status })] }],
      "POST /api/bookings/1/cancel": () => {
        status = "cancelled";
        return [200, { booking: booking({ status }) }];
      },
    });
    vi.stubGlobal("confirm", () => true);
    renderApp("/bookings", user);

    await userEvent.click(await screen.findByRole("button", { name: /cancel/i }));

    expect(await screen.findByText("Cancelled")).toBeInTheDocument();
    expect(calls.some((c) => c.path === "/api/bookings/1/cancel")).toBe(true);
  });

  it("does nothing when the confirmation is dismissed", async () => {
    const calls = fakeApi({ "GET /api/bookings/me": [200, { bookings: [booking()] }] });
    vi.stubGlobal("confirm", () => false);
    renderApp("/bookings", user);

    await userEvent.click(await screen.findByRole("button", { name: /cancel/i }));

    expect(calls).toHaveLength(1);
  });

  it("shows an empty state", async () => {
    fakeApi({ "GET /api/bookings/me": [200, { bookings: [] }] });
    renderApp("/bookings", user);

    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument();
  });
});
