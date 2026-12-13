import type { InputHTMLAttributes, ReactNode } from "react";

export const button =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100";
export const primary = `${button} bg-accent text-white shadow-[0_8px_20px_-8px_rgb(214_58_90/0.65)] hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_12px_24px_-8px_rgb(214_58_90/0.75)] disabled:hover:translate-y-0 disabled:hover:shadow-none`;
export const secondary = `${button} border border-ink/15 bg-white/80 text-ink hover:border-ink/40 hover:bg-white hover:shadow-sm`;
export const control =
  "w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgb(29_24_54/0.04)] outline-none transition duration-200 placeholder:text-ink/35 hover:border-ink/30 focus:border-accent focus:ring-3 focus:ring-accent/15";

export function Field({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm font-medium text-ink/85">
      <span className="mb-1.5 block text-xs font-semibold tracking-wide text-ink/70 uppercase">{label}</span>
      <input className={control} {...props} />
    </label>
  );
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-85" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V1a11 11 0 0 0-11 11h3Z" />
    </svg>
  );
}

export function Alert({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "success" }) {
  const styles =
    tone === "error"
      ? "border-red-200 bg-red-50/95 text-red-900"
      : "border-emerald-200 bg-emerald-50/95 text-emerald-900";

  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`animate-alert flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-sm ${styles}`}
    >
      {tone === "error" ? (
        <svg className="size-4 shrink-0 text-red-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
            clipRule="evenodd"
          />
        </svg>
      ) : (
        <svg className="size-4 shrink-0 text-emerald-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
            clipRule="evenodd"
          />
        </svg>
      )}
      <span>{children}</span>
    </p>
  );
}

export function PageTitle({
  title,
  eyebrow,
  action,
  children,
}: {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-6">
      <div>
        {eyebrow && (
          <p className="mb-1.5 text-xs font-bold tracking-[0.18em] text-accent uppercase">{eyebrow}</p>
        )}
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{title}</h1>
        {children && <p className="mt-2 max-w-xl text-base text-ink/65">{children}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="animate-card rounded-3xl border border-dashed border-ink/20 bg-white/55 px-6 py-16 text-center shadow-sm">
      <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-ink/5 text-ink/45">
        <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
        </svg>
      </div>
      <p className="text-sm font-medium text-ink/65">{children}</p>
    </div>
  );
}

export function TicketSkeletonGrid() {
  return (
    <div aria-busy="true" aria-label="Loading events…">
      <span className="sr-only">Loading events…</span>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="overflow-hidden rounded-3xl border border-ink/8 bg-white/80 shadow-sm"
          >
            <div className="skeleton-shimmer h-2 w-full" />
            <div className="space-y-3 p-6">
              <div className="skeleton-shimmer h-3 w-24 rounded-full" />
              <div className="skeleton-shimmer h-7 w-3/4 rounded-lg" />
              <div className="skeleton-shimmer h-4 w-1/2 rounded-full" />
              <div className="skeleton-shimmer h-4 w-2/3 rounded-full" />
            </div>
            <div className="border-t-2 border-dashed border-ink/10" />
            <div className="flex items-center justify-between p-6">
              <div className="space-y-2">
                <div className="skeleton-shimmer h-6 w-20 rounded-lg" />
                <div className="skeleton-shimmer h-3 w-16 rounded-full" />
              </div>
              <div className="skeleton-shimmer h-10 w-24 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
