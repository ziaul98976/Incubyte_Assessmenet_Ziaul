/** Reads runtime settings from the environment. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  if (env.NODE_ENV === "production" && !env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be set in production");
  }
  return {
    port: Number(env.PORT ?? 4000),
    databasePath: env.DATABASE_PATH ?? "data/tickets.sqlite",
    jwtSecret: env.JWT_SECRET ?? "local-development-secret",
    admin: {
      name: env.ADMIN_NAME ?? "Admin",
      email: env.ADMIN_EMAIL ?? "admin@example.com",
      password: env.ADMIN_PASSWORD ?? "Admin@12345",
    },
  };
}
