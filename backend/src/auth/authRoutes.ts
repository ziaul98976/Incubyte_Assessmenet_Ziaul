import { Router } from "express";
import { z } from "zod";
import { parse } from "../http/validate";
import type { AuthService } from "./authService";

const email = z.string().trim().toLowerCase().pipe(z.email("must be a valid email address"));

const registerSchema = z.object({
  name: z.string().trim().min(1, "is required").max(100),
  email,
  // bcrypt only considers the first 72 bytes.
  password: z.string().min(8, "must be at least 8 characters").max(72),
});

const loginSchema = z.object({ email, password: z.string().min(1, "is required") });

export function authRoutes(auth: AuthService): Router {
  const router = Router();

  router.post("/register", async (req, res) => {
    res.status(201).json(await auth.register(parse(registerSchema, req.body)));
  });

  router.post("/login", async (req, res) => {
    const { email, password } = parse(loginSchema, req.body);
    res.json(await auth.login(email, password));
  });

  return router;
}
