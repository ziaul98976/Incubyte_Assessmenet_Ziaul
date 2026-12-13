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

  return (
    <>
      <PageTitle title="Manage events">Add, edit and remove events, or release more seats.</PageTitle>
      <div className="mb-6 flex justify-end">
        <button className={primary} onClick={() => open({ kind: "create" })}>Add event</button>
      </div>
      <div className="mb-4 space-y-3 empty:hidden">
        {message && <Alert tone={message.tone}>{message.text}</Alert>}
        {error && <Alert>{error}</Alert>}
      </div>
      {data?.events.length === 0 && <Empty>No upcoming events. Add the first one.</Empty>}

      <ul className="divide-y divide-ink/10 overflow-hidden rounded-3xl bg-white empty:hidden">
        {data?.events.map((event) => (
          <li key={event.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 p-5">
            <div className="min-w-60 flex-1">
              <h2 className="font-display text-lg font-extrabold">{event.name}</h2>
              <p className="text-sm text-ink/60">{event.code} · {event.venue} · {formatDateTime(event.startsAt)}</p>
            </div>
            <p className="text-sm font-semibold">{formatPrice(event.price)} · {plural(event.seatsAvailable, "seat")}</p>
            <div className="flex gap-2">
              <button className={secondary} onClick={() => open({ kind: "edit", event })}>Edit</button>
              <button className={secondary} onClick={() => open({ kind: "seats", event })}>Add seats</button>
              <button className={`${secondary} text-red-700`} onClick={() => remove(event)}>Delete</button>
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
