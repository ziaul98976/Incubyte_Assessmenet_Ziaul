import { useState } from "react";
import { useResource } from "../api/useResource";
import { useAuth } from "../auth/AuthContext";
import { Alert, Empty, PageTitle, secondary } from "../components/ui";
import { formatDateTime, formatPrice, hasStarted, plural } from "../lib/format";
import type { Booking } from "../types";

export function BookingsPage() {
  const { api } = useAuth();
  const { data, error, reload } = useResource<{ bookings: Booking[] }>("/bookings/me");
  const [failure, setFailure] = useState("");

  async function cancel(booking: Booking) {
    if (!window.confirm(`Cancel your ${plural(booking.tickets, "ticket")} for ${booking.event.name}?`)) return;
    setFailure("");
    try {
      await api(`/bookings/${booking.id}/cancel`, { method: "POST" });
    } catch (cause) {
      setFailure((cause as Error).message);
    }
    reload();
  }

  return (
    <>
      <PageTitle title="My bookings" eyebrow="Your passes">
        Your tickets, past and upcoming.
      </PageTitle>
      {(failure || error) && <div className="mb-4"><Alert>{failure || error}</Alert></div>}
      {!data && !error && (
        <div className="space-y-4" aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className="skeleton-shimmer h-24 rounded-3xl border border-ink/8 bg-white/70" />
          ))}
        </div>
      )}
      {data?.bookings.length === 0 && <Empty>You have no bookings yet.</Empty>}
      <ul className="space-y-4">
        {data?.bookings.map((booking, index) => {
          const cancelled = booking.status === "cancelled";
          return (
            <li
              key={booking.id}
              style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
              className={`animate-card flex flex-wrap items-center gap-x-8 gap-y-4 rounded-3xl border border-ink/8 border-l-4 bg-white p-6 shadow-[0_8px_28px_-18px_rgb(29_24_54/0.25)] transition-all duration-200 ${
                cancelled ? "border-l-ink/25 opacity-65" : "border-l-emerald-500 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-18px_rgb(29_24_54/0.3)]"
              }`}
            >
              <div className="min-w-56 flex-1">
                <h2 className="font-display text-xl font-extrabold text-ink">{booking.event.name}</h2>
                <p className="mt-0.5 text-sm font-medium text-ink/75">
                  {formatDateTime(booking.event.startsAt)} · {booking.event.venue}
                </p>
                <p className="mt-1 text-xs text-ink/50">Booked {formatDateTime(booking.bookedAt)}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-xl font-extrabold text-ink">{formatPrice(booking.totalPrice)}</p>
                <p className="text-sm text-ink/60">{plural(booking.tickets, "ticket")}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  cancelled ? "bg-ink/10 text-ink/70" : "bg-emerald-100 text-emerald-800"
                }`}
              >
                <span className={`size-1.5 rounded-full ${cancelled ? "bg-ink/40" : "bg-emerald-600"}`} />
                {cancelled ? "Cancelled" : "Confirmed"}
              </span>
              {!cancelled && !hasStarted(booking.event.startsAt) && (
                <button className={secondary} onClick={() => cancel(booking)}>Cancel booking</button>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
