import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useResource } from "../api/useResource";
import { useAuth } from "../auth/AuthContext";
import { AddSeatsForm } from "../components/AddSeatsForm";
import { EventForm } from "../components/EventForm";
import { Modal } from "../components/Modal";
import { Alert, Empty, PageTitle, primary, secondary } from "../components/ui";
import { formatDateTime, formatPrice, plural } from "../lib/format";
import type { EventItem } from "../types";

type Dialog = { kind: "create" } | { kind: "edit" | "seats"; event: EventItem };

export function AdminPage() {
  const { user, api } = useAuth();
  const { data, error, reload } = useResource<{ events: EventItem[] }>("/events");
  const [dialog, setDialog] = useState<Dialog>();
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string }>();

  // The API enforces this too; redirecting just avoids showing controls that cannot work.
  if (user?.role !== "admin") return <Navigate to="/" replace />;

  const open = (next: Dialog) => (setMessage(undefined), setDialog(next));
  const close = () => setDialog(undefined);
  const done = (text: string) => {
    setMessage({ tone: "success", text });
    close();
    reload();
  };

  async function remove(event: EventItem) {
    if (!window.confirm(`Delete ${event.name}?`)) return;
    setMessage(undefined);
    try {
      await api(`/events/${event.id}`, { method: "DELETE" });
      done(`${event.name} deleted.`);
    } catch (cause) {
      setMessage({ tone: "error", text: (cause as Error).message });
    }
  }

  const totalSeats = data?.events.reduce((sum, item) => sum + item.seatsAvailable, 0) ?? 0;

  return (
    <>
      <PageTitle
        title="Manage events"
        eyebrow="Admin console"
        action={<button className={primary} onClick={() => open({ kind: "create" })}>Add event</button>}
      >
        Add, edit and remove events, or release more seats.
      </PageTitle>

      {data && data.events.length > 0 && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-ink/8 bg-white/80 px-5 py-4 shadow-sm">
            <p className="text-xs font-bold tracking-wider text-ink/50 uppercase">Upcoming events</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-ink">{data.events.length}</p>
          </div>
          <div className="rounded-2xl border border-ink/8 bg-white/80 px-5 py-4 shadow-sm">
            <p className="text-xs font-bold tracking-wider text-ink/50 uppercase">Total seats available</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-ink">{totalSeats.toLocaleString()}</p>
          </div>
        </div>
      )}

      <div className="mb-4 space-y-3 empty:hidden">
        {message && <Alert tone={message.tone}>{message.text}</Alert>}
        {error && <Alert>{error}</Alert>}
      </div>
      {data?.events.length === 0 && <Empty>No upcoming events. Add the first one.</Empty>}

      <ul className="divide-y divide-ink/8 overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-[0_12px_36px_-20px_rgb(29_24_54/0.25)] empty:hidden">
        {data?.events.map((event, index) => (
          <li
            key={event.id}
            style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
            className="animate-card flex flex-wrap items-center gap-x-6 gap-y-3 p-5 transition-colors duration-150 hover:bg-paper/45"
          >
            <div className="min-w-60 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-extrabold text-ink">{event.name}</h2>
                <span className="rounded-full bg-ink/6 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-ink/70">
                  {event.category}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-ink/60">{event.code} · {event.venue} · {formatDateTime(event.startsAt)}</p>
            </div>
            <p className="rounded-full bg-paper px-3.5 py-1.5 text-sm font-semibold text-ink">
              {formatPrice(event.price)} · {plural(event.seatsAvailable, "seat")}
            </p>
            <div className="flex flex-wrap gap-2">
              <button className={secondary} onClick={() => open({ kind: "edit", event })}>Edit</button>
              <button className={secondary} onClick={() => open({ kind: "seats", event })}>Add seats</button>
              <button
                className={`${secondary} border-red-200 text-red-700 hover:border-red-400 hover:bg-red-50`}
                onClick={() => remove(event)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {dialog?.kind === "create" && (
        <Modal title="New event" onClose={close}>
          <EventForm onSubmit={async (body) => {
            await api("/events", { method: "POST", body });
            done(`${body.name} added.`);
          }} />
        </Modal>
      )}
      {dialog?.kind === "edit" && (
        <Modal title="Edit event" onClose={close}>
          <EventForm event={dialog.event} onSubmit={async (body) => {
            await api(`/events/${dialog.event.id}`, { method: "PUT", body });
            done(`${body.name} updated.`);
          }} />
        </Modal>
      )}
      {dialog?.kind === "seats" && (
        <Modal title={`Add seats to ${dialog.event.name}`} onClose={close}>
          <AddSeatsForm onSubmit={async (seats) => {
            await api(`/events/${dialog.event.id}/add-seats`, { method: "POST", body: { seats } });
            done(`${plural(seats, "seat")} added to ${dialog.event.name}.`);
          }} />
        </Modal>
      )}
    </>
  );
}
