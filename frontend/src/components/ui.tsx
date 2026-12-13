import type { InputHTMLAttributes, ReactNode } from "react";

export const button =
  "inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40";
export const primary = `${button} bg-accent text-white hover:brightness-110`;
export const secondary = `${button} border border-ink/20 hover:border-ink/60`;
export const control =
  "w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";

export function Field({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm font-medium">
      <span className="mb-1.5 block">{label}</span>
      <input className={control} {...props} />
    </label>
  );
}

export function Alert({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "success" }) {
  const colour = tone === "error" ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ${colour}`}>
      {children}
    </p>
  );
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-8">
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      {children && <p className="mt-2 max-w-xl text-ink/65">{children}</p>}
    </header>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-ink/25 px-6 py-14 text-center text-ink/60">{children}</p>;
}
