import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Alert, Field, primary, Spinner } from "../components/ui";

const COPY = {
  login: {
    title: "Sign in",
    subtitle: "Welcome back. Enter your details to view upcoming shows and your passes.",
    action: "Sign in",
    prompt: "New here?",
    to: "/register",
    link: "Create an account",
  },
  register: {
    title: "Join Marquee",
    subtitle: "Create a free account to browse events and reserve seats in seconds.",
    action: "Create account",
    prompt: "Already a member?",
    to: "/login",
    link: "Sign in",
  },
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
      <aside className="relative flex flex-col justify-between gap-10 overflow-hidden bg-ink p-8 text-paper lg:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-accent/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 size-96 rounded-full bg-gold/15 blur-3xl"
        />

        <div className="relative flex items-center gap-2.5">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent font-display text-base font-extrabold text-white shadow-md">
            M
          </span>
          <p className="font-display text-2xl font-extrabold tracking-tight">
            Marquee<span className="text-accent">.</span>
          </p>
        </div>

        <div className="relative space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1 text-xs font-semibold tracking-wider text-gold uppercase">
            <span className="size-1.5 rounded-full bg-gold" />
            Live box office
          </p>
          <p className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Good nights start with a <span className="text-gold">good seat.</span>
          </p>
          <p className="max-w-md text-base text-paper/70">
            Discover upcoming concerts, conferences, sport and theatre—and lock in your tickets instantly.
          </p>
        </div>

        <div className="relative hidden rounded-3xl border border-white/12 bg-white/6 p-5 backdrop-blur-sm sm:block">
          <div className="flex items-center justify-between text-xs text-paper/60">
            <span className="font-semibold tracking-wider uppercase">Sample pass</span>
            <span className="font-mono">ROW A · SEAT 12</span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-4">
            <div>
              <p className="font-display text-lg font-bold text-paper">Instant confirmation</p>
              <p className="text-xs text-paper/65">Cancel anytime before doors open.</p>
            </div>
            <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-300">
              Verified
            </span>
          </div>
        </div>
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <div
          key={mode}
          className="animate-card w-full max-w-md rounded-3xl border border-ink/10 bg-white/90 p-7 shadow-[0_24px_60px_-24px_rgb(29_24_54/0.25)] backdrop-blur-sm sm:p-9"
        >
          <form onSubmit={submit} className="space-y-4">
            <div className="mb-6">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">{copy.title}</h1>
              <p className="mt-1.5 text-sm text-ink/60">{copy.subtitle}</p>
            </div>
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
            <button className={`${primary} mt-2 w-full`} disabled={busy}>
              {busy && <Spinner />}
              <span>{copy.action}</span>
            </button>
            <p className="pt-2 text-center text-sm text-ink/65">
              {copy.prompt}{" "}
              <Link className="font-semibold text-accent underline underline-offset-4 transition hover:text-ink" to={copy.to}>
                {copy.link}
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
