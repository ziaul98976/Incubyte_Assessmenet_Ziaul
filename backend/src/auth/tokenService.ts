import jwt from "jsonwebtoken";
import type { Role } from "./userRepository";

export interface Identity {
  id: number;
  role: Role;
}

/** Issues and verifies the JWTs that protect the API. */
export class TokenService {
  constructor(private readonly secret: string) {}

  sign(identity: Identity): string {
    return jwt.sign({ role: identity.role }, this.secret, { subject: String(identity.id), expiresIn: "8h" });
  }

  /** Throws if the token is malformed, tampered with or expired. */
  verify(token: string): Identity {
    const payload = jwt.verify(token, this.secret) as jwt.JwtPayload;
    return { id: Number(payload.sub), role: payload.role as Role };
  }
}
