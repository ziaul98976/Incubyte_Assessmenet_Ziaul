import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { fakeApi } from "./fakeApi";
import { admin, renderApp, user } from "./fixtures";

describe("authentication", () => {
  it("sends visitors who are not signed in to the login form", () => {
    fakeApi({});
    renderApp("/bookings");

    expect(screen.getByRole("heading", { name: /sign in/i })).toBeInTheDocument();
  });

  it("signs in and shows the events dashboard", async () => {
    const calls = fakeApi({
      "POST /api/auth/login": [200, { token: "tok", user }],
      "GET /api/events": [200, { events: [] }],
    });
    renderApp("/login");

    await userEvent.type(screen.getByLabelText(/email/i), "asha@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "password123");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByRole("heading", { name: /upcoming events/i })).toBeInTheDocument();
    expect(calls[0].body).toEqual({ email: "asha@example.com", password: "password123" });
    expect(calls.at(-1)?.auth).toBe("Bearer tok");
  });

  it("shows the server's error message", async () => {
    fakeApi({ "POST /api/auth/login": [401, { error: { message: "Invalid email or password" } }] });
    renderApp("/login");

    await userEvent.type(screen.getByLabelText(/email/i), "asha@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "nope-nope");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
  });

  it("registers a new account", async () => {
    const calls = fakeApi({
      "POST /api/auth/register": [201, { token: "tok", user }],
      "GET /api/events": [200, { events: [] }],
    });
    renderApp("/register");

    await userEvent.type(screen.getByLabelText(/name/i), "Asha");
    await userEvent.type(screen.getByLabelText(/email/i), "asha@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "password123");
    await userEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByRole("heading", { name: /upcoming events/i })).toBeInTheDocument();
    expect(calls[0].body.name).toBe("Asha");
  });

  it("returns to the login form when the token has expired", async () => {
    fakeApi({ "GET /api/events": [401, { error: { message: "Please log in to continue" } }] });
    renderApp("/", user);

    expect(await screen.findByRole("heading", { name: /sign in/i })).toBeInTheDocument();
    expect(localStorage.getItem("session")).toBeNull();
  });

  it("shows the manage link to admins only", async () => {
    fakeApi({ "GET /api/events": [200, { events: [] }] });
    const view = renderApp("/", user);
    expect(screen.queryByRole("link", { name: /manage/i })).not.toBeInTheDocument();
    view.unmount();

    renderApp("/", admin);
    expect(screen.getByRole("link", { name: /manage/i })).toBeInTheDocument();
  });
});
