import bcrypt from "bcryptjs";
import { AppError } from "../errors/AppError";
import type { TokenService } from "./tokenService";
import type { User, UserRepository } from "./userRepository";

export interface Session {
  token: string;
  user: User;
}

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly tokens: TokenService,
  ) {}

  async register(input: { name: string; email: string; password: string }): Promise<Session> {
    const passwordHash = await bcrypt.hash(input.password, 10);
    // Checked after hashing so nothing can be awaited between check and insert.
    if (this.users.findByEmail(input.email)) {
      throw new AppError(409, "EMAIL_TAKEN", "An account with this email already exists");
    }
    const user = this.users.create({ name: input.name, email: input.email, passwordHash, role: "user" });
    return this.startSession(user);
  }

  async login(email: string, password: string): Promise<Session> {
    const found = this.users.findByEmail(email);
    if (!found || !(await bcrypt.compare(password, found.passwordHash))) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }
    const { passwordHash: _, ...user } = found;
    return this.startSession(user);
  }

  private startSession(user: User): Session {
    return { user, token: this.tokens.sign(user) };
  }
}
