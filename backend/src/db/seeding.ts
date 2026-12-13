import bcrypt from "bcryptjs";
import { EventRepository } from "../events/eventRepository";
import type { Category } from "../events/event";
import type { Db } from "./database";

/** Creates the admin account, or resets an existing account with that email to admin. */
export async function seedAdmin(db: Db, admin: { name: string; email: string; password: string }) {
  const passwordHash = await bcrypt.hash(admin.password, 10);
  db.prepare(
    `INSERT INTO users (name, email, password_hash, role) VALUES (@name, @email, @passwordHash, 'admin')
     ON CONFLICT (email) DO UPDATE SET role = 'admin', password_hash = excluded.password_hash`,
  ).run({ name: admin.name, email: admin.email.toLowerCase(), passwordHash });
}

type Sample = [code: string, name: string, venue: string, category: Category, days: number, price: number, seats: number];

const SAMPLES: Sample[] = [
  ["CON-101", "Monsoon Strings Live", "Riverside Amphitheatre", "concert", 12, 1499, 240],
  ["CNF-202", "DevCraft Summit", "Tech Park Convention Hall", "conference", 25, 2999, 120],
  ["SPT-303", "City Derby Final", "National Stadium", "sports", 34, 799, 500],
  ["THR-404", "The Glass Orchard", "Old Town Playhouse", "theatre", 47, 650, 6],
  ["CON-505", "Midnight Synth Festival", "Harbour Grounds", "concert", 61, 2200, 0],
  ["OTH-606", "Street Food Carnival", "Central Gardens", "other", 75, 199, 1000],
];

/** Fills an empty database with demo events relative to `now`. */
export function seedSampleEvents(db: Db, now: Date) {
  const events = new EventRepository(db);
  for (const [code, name, venue, category, days, price, seatsAvailable] of SAMPLES) {
    if (events.findByCode(code)) continue;
    const startsAt = new Date(now.getTime() + days * 86_400_000);
    startsAt.setUTCHours(13, 30, 0, 0);
    events.create({ code, name, venue, category, startsAt: startsAt.toISOString(), price, seatsAvailable });
  }
}
