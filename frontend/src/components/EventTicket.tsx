import type { Category, EventItem } from "../types";
import { formatDateTime, formatPrice, hasStarted, plural } from "../lib/format";
import { primary } from "./ui";

const STRIPE: Record<Category, string> = {
  concert: "from-accent to-rose-400",
  conference: "from-indigo-600 to-violet-500",
  sports: "from-emerald-600 to-teal-500",
  theatre: "from-gold to-amber-400",
  other: "from-slate-600 to-slate-400",
};

const BADGE: Record<Category, string> = {
  concert: "bg-accent/10 text-accent",
  conference: "bg-indigo-50 text-indigo-700",
  sports: "bg-emerald-50 text-emerald-700",
  theatre: "bg-amber-50 text-amber-800",
  other: "bg-slate-100 text-slate-700",
};

/** An event drawn as a ticket: details above the perforation, price and action on the stub. */
export function EventTicket({
  event,
  onBook,
  index = 0,
}: {
  event: EventItem;
  onBook: (event: EventItem) => void;
  index?: number;
}) {
  const started = hasStarted(event.startsAt);
  const soldOut = event.seatsAvailable === 0;
  const low = !soldOut && event.seatsAvailable <= 10;

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
      className="animate-card group flex flex-col overflow-hidden rounded-3xl border border-ink/8 bg-white shadow-[0_10px_30px_-16px_rgb(29_24_54/0.28)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_22px_45px_-18px_rgb(29_24_54/0.35)]"
    >
      <div className={`h-2.5 bg-gradient-to-r ${STRIPE[event.category]}`} />
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${BADGE[event.category]}`}>
            {event.category}
          </span>
          <span className="font-mono text-xs font-semibold tracking-wider text-ink/45">{event.code}</span>
        </div>

        <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight text-ink transition-colors duration-200 group-hover:text-accent">
          {event.name}
        </h2>

        <div className="mt-4 space-y-1.5 text-sm">
          <p className="flex items-center gap-2 font-medium text-ink/85">
            <svg className="size-4 shrink-0 text-ink/45" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M5.75 2a.75.75 0 0 1 .75.75V4h7V2.75a.75.75 0 0 1 1.5 0V4h.25A2.75 2.75 0 0 1 18 6.75v8.5A2.75 2.75 0 0 1 15.25 18H4.75A2.75 2.75 0 0 1 2 15.25v-8.5A2.75 2.75 0 0 1 4.75 4H5V2.75A.75.75 0 0 1 5.75 2Zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75Z"
                clipRule="evenodd"
              />
            </svg>
            <span>{formatDateTime(event.startsAt)}</span>
          </p>
          <p className="flex items-center gap-2 text-ink/60">
            <svg className="size-4 shrink-0 text-ink/40" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="m9.69 18.933.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 1 0 3 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 0 0 2.273 1.765 11.842 11.842 0 0 0 .976.544l.062.029.018.008.006.003ZM10 11.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z"
                clipRule="evenodd"
              />
            </svg>
            <span>{event.venue}</span>
          </p>
        </div>
      </div>

      {/* Perforation with a notch punched out of each edge. */}
      <div className="relative border-t-2 border-dashed border-ink/12">
        <span className="absolute -left-3 -top-3 size-6 rounded-full border-r border-ink/8 bg-paper" />
        <span className="absolute -right-3 -top-3 size-6 rounded-full border-l border-ink/8 bg-paper" />
      </div>

      <div className="flex items-center justify-between gap-3 bg-paper/35 p-6">
        <div>
          <p className="font-display text-2xl font-extrabold text-ink">{formatPrice(event.price)}</p>
          <p className={`mt-0.5 flex items-center gap-1.5 text-xs font-semibold ${low ? "text-accent" : "text-ink/55"}`}>
            {low && (
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
            )}
            <span>{soldOut ? "No seats left" : `${plural(event.seatsAvailable, "seat")} left`}</span>
          </p>
        </div>
        <button className={primary} disabled={soldOut || started} onClick={() => onBook(event)}>
          {started ? "Started" : soldOut ? "Sold out" : "Book"}
        </button>
      </div>
    </article>
  );
}
