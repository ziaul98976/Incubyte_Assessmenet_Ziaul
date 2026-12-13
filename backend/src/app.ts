import cors from "cors";
import express from "express";
import { authRoutes } from "./auth/authRoutes";
import { AuthService } from "./auth/authService";
import { TokenService } from "./auth/tokenService";
import { UserRepository } from "./auth/userRepository";
import type { Db } from "./db/database";
import { errorHandler } from "./http/errorHandler";

export interface AppDependencies {
  db: Db;
  jwtSecret: string;
  /** Injectable clock so "past event" rules are testable. */
  now?: () => Date;
}

/** Composition root: wires repositories, services and routes together. */
export function createApp({ db, jwtSecret }: AppDependencies) {
  const tokens = new TokenService(jwtSecret);
  const auth = new AuthService(new UserRepository(db), tokens);

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use("/api/auth", authRoutes(auth));
  app.use(errorHandler);
  return app;
}
