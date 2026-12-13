import { Router } from "express";
import { z } from "zod";
import { parseId } from "../http/params";
import { parse } from "../http/validate";
import type { BookingService } from "./bookingService";

const bookSchema = z.object({
  tickets: z.int("must be a whole number").min(1, "must be at least 1"),
});

/** Booking actions that live under `/api/events/:id`. */
export function eventBookingRoutes(bookings: BookingService): Router {
  const router = Router();

  router.post("/:id/book", (req, res) => {
    const eventId = parseId(req.params.id, "Event");
    const { tickets } = parse(bookSchema, req.body);
    res.status(201).json({ booking: bookings.book(req.user!.id, eventId, tickets) });
  });

  return router;
}

export function bookingRoutes(bookings: BookingService): Router {
  const router = Router();

  router.get("/me", (req, res) => {
    res.json({ bookings: bookings.listForUser(req.user!.id) });
  });

  router.post("/:id/cancel", (req, res) => {
    const bookingId = parseId(req.params.id, "Booking");
    res.json({ booking: bookings.cancel(req.user!.id, bookingId) });
  });

  return router;
}
