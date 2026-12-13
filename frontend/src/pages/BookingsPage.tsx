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
      <PageTitle title="My bookings">Your tickets, past and upcoming.</PageTitle>
      {(failure || error) && <div className="mb-4"><Alert>{failure || error}</Alert></div>}
      {data?.bookings.length === 0 && <Empty>You have no bookings yet.</Empty>}
      <ul className="space-y-4">
        {data?.bookings.map((booking) => {
          const cancelled = booking.status === "cancelled";
          return (
            <li key={booking.id} className={`flex flex-wrap items-center gap-x-8 gap-y-3 rounded-3xl bg-white p-6 ${cancelled ? "opacity-60" : ""}`}>
              <div className="min-w-56 flex-1">
                <h2 className="font-display text-xl font-extrabold">{booking.event.name}</h2>
                <p className="text-sm">{formatDateTime(booking.event.startsAt)} · {booking.event.venue}</p>
                <p className="text-xs text-ink/55">Booked {formatDateTime(booking.bookedAt)}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-xl font-extrabold">{formatPrice(booking.totalPrice)}</p>
                <p className="text-sm text-ink/60">{plural(booking.tickets, "ticket")}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${cancelled ? "bg-ink/10" : "bg-emerald-100 text-emerald-800"}`}>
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
