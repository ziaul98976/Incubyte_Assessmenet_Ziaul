import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Alert, Field, primary } from "../components/ui";

const COPY = {
  login: { title: "Sign in", action: "Sign in", prompt: "New here?", to: "/register", link: "Create an account" },
  register: { title: "Join Marquee", action: "Create account", prompt: "Already a member?", to: "/login", link: "Sign in" },
};

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const { user, signIn } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const copy = COPY[mode];

  if (user) return <Navigate to="/" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signIn(mode, Object.fromEntries(new FormData(event.currentTarget)));
    } catch (cause) {
      setError((cause as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="flex flex-col justify-between gap-10 bg-ink p-8 text-paper lg:p-14">
        <p className="font-display text-2xl font-extrabold">Marquee<span className="text-accent">.</span></p>
        <p className="font-display text-4xl font-extrabold leading-[1.05] sm:text-6xl">
          Good nights start with a <span className="text-gold">good seat.</span>
        </p>
        <p className="text-paper/60">Concerts, conferences, sport and theatre.</p>
      </aside>
      <main className="flex items-center justify-center p-8">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4">
          <h1 className="font-display text-3xl font-extrabold">{copy.title}</h1>
          {error && <Alert>{error}</Alert>}
          {mode === "register" && <Field label="Name" name="name" required autoComplete="name" />}
          <Field label="Email" name="email" type="email" required autoComplete="email" />
          <Field
            label="Password"
            name="password"
            type="password"
            required
            minLength={mode === "register" ? 8 : undefined}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
          />
          <button className={`${primary} w-full`} disabled={busy}>{copy.action}</button>
          <p className="text-center text-sm text-ink/65">
            {copy.prompt} <Link className="font-semibold text-accent underline" to={copy.to}>{copy.link}</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
