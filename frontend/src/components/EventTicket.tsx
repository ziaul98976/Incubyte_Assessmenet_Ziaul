import type { Category, EventItem } from "../types";
import { formatDateTime, formatPrice, hasStarted, plural } from "../lib/format";
import { primary } from "./ui";

const STRIPE: Record<Category, string> = {
  concert: "bg-accent",
  conference: "bg-indigo-600",
  sports: "bg-emerald-600",
  theatre: "bg-gold",
  other: "bg-slate-500",
};

/** An event drawn as a ticket: details above the perforation, price and action on the stub. */
export function EventTicket({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const started = hasStarted(event.startsAt);
  const soldOut = event.seatsAvailable === 0;
  const low = !soldOut && event.seatsAvailable <= 10;

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_8px_30px_-16px_rgb(29_24_54/0.35)] transition hover:-translate-y-0.5">
      <div className={`h-2 ${STRIPE[event.category]}`} />
      <div className="flex-1 p-6">
        <p className="text-xs font-semibold capitalize text-ink/50">{event.category} · {event.code}</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight">{event.name}</h2>
        <p className="mt-3 text-sm font-medium">{formatDateTime(event.startsAt)}</p>
        <p className="text-sm text-ink/60">{event.venue}</p>
      </div>
      {/* Perforation with a notch punched out of each edge. */}
      <div className="relative border-t-2 border-dashed border-ink/15">
        <span className="absolute -left-3 -top-3 size-6 rounded-full bg-paper" />
        <span className="absolute -right-3 -top-3 size-6 rounded-full bg-paper" />
      </div>
      <div className="flex items-center justify-between gap-3 p-6">
        <div>
          <p className="font-display text-2xl font-extrabold">{formatPrice(event.price)}</p>
          <p className={`text-xs font-semibold ${low ? "text-accent" : "text-ink/55"}`}>
            {soldOut ? "No seats left" : `${plural(event.seatsAvailable, "seat")} left`}
          </p>
        </div>
        <button className={primary} disabled={soldOut || started} onClick={() => onBook(event)}>
          {started ? "Started" : soldOut ? "Sold out" : "Book"}
        </button>
      </div>
    </article>
  );
}
