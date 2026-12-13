import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError";
import type { Identity, TokenService } from "./tokenService";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: Identity;
    }
  }
}

/** Requires a valid `Authorization: Bearer <token>` header. */
export function requireAuth(tokens: TokenService): RequestHandler {
  return (req, _res, next) => {
    const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
    try {
      if (scheme !== "Bearer" || !token) throw new Error("missing token");
      req.user = tokens.verify(token);
    } catch {
      throw new AppError(401, "UNAUTHENTICATED", "Please log in to continue");
    }
    next();
  };
}

/** Must be mounted after `requireAuth`. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== "admin") throw new AppError(403, "FORBIDDEN", "Admin access is required");
  next();
};
