import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app";
import { openDatabase } from "../src/db/database";

export const NOW = new Date("2027-01-01T12:00:00.000Z");

/**
 * Builds an app backed by a throw-away SQLite *file* and a controllable clock,
 * so time-dependent rules can be tested deterministically.
 */
export function createTestContext() {
  const dir = mkdtempSync(join(tmpdir(), "tickets-"));
  const db = openDatabase(join(dir, "test.sqlite"));
  let current = NOW;
  const app = createApp({ db, jwtSecret: "test-secret", now: () => current });

  return {
    app,
    db,
    api: () => request(app),
    setNow: (date: Date) => {
      current = date;
    },
    cleanup: () => {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

export type TestContext = ReturnType<typeof createTestContext>;
