import { BookingRepository } from "./bookings/bookingRepository";
import { bookingRoutes, eventBookingRoutes } from "./bookings/bookingRoutes";
import { BookingService } from "./bookings/bookingService";
import cors from "cors";
import express from "express";
import { authRoutes } from "./auth/authRoutes";
import { AuthService } from "./auth/authService";
import { requireAuth } from "./auth/middleware";
import { TokenService } from "./auth/tokenService";
import { UserRepository } from "./auth/userRepository";
import type { Db } from "./db/database";
import { EventRepository } from "./events/eventRepository";
import { eventRoutes } from "./events/eventRoutes";
import { EventService } from "./events/eventService";
import { errorHandler } from "./http/errorHandler";

export interface AppDependencies {
  db: Db;
  jwtSecret: string;
  /** Injectable clock so "past event" rules are testable. */
  now?: () => Date;
}

/** Composition root: wires repositories, services and routes together. */
export function createApp({ db, jwtSecret, now = () => new Date() }: AppDependencies) {
  const tokens = new TokenService(jwtSecret);
  const auth = new AuthService(new UserRepository(db), tokens);

  const eventRepository = new EventRepository(db);
  const bookingRepository = new BookingRepository(db);
  const events = new EventService(eventRepository, bookingRepository, now);
  const bookings = new BookingService(db, events, eventRepository, bookingRepository, now);

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use("/api/auth", authRoutes(auth));
  app.use("/api/events", requireAuth(tokens), eventRoutes(events), eventBookingRoutes(bookings));
  app.use("/api/bookings", requireAuth(tokens), bookingRoutes(bookings));
  app.use(errorHandler);
  return app;
}
