import { Router } from "express";
import { requireAdmin } from "../auth/middleware";
import { parseId } from "../http/params";
import { parse } from "../http/validate";
import { addSeatsSchema, createEventSchema, searchSchema, updateEventSchema } from "./eventSchemas";
import type { EventService } from "./eventService";

export function eventRoutes(events: EventService): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    res.json({ events: events.listUpcoming() });
  });

  router.get("/search", (req, res) => {
    res.json({ events: events.listUpcoming(parse(searchSchema, req.query)) });
  });

  router.post("/", requireAdmin, (req, res) => {
    res.status(201).json({ event: events.create(parse(createEventSchema, req.body)) });
  });

  router.post("/:id/add-seats", requireAdmin, (req, res) => {
    const id = parseId(req.params.id, "Event");
    res.json({ event: events.addSeats(id, parse(addSeatsSchema, req.body).seats) });
  });

  router.put("/:id", requireAdmin, (req, res) => {
    const id = parseId(req.params.id, "Event");
    res.json({ event: events.update(id, parse(updateEventSchema, req.body)) });
  });

  router.delete("/:id", requireAdmin, (req, res) => {
    events.delete(parseId(req.params.id, "Event"));
    res.status(204).end();
  });

  return router;
}
