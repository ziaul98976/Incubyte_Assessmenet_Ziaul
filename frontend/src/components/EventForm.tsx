import { useState, type FormEvent } from "react";
import { CATEGORIES, type EventInput, type EventItem } from "../types";
import { Alert, control, Field, primary, Spinner } from "./ui";

/** `datetime-local` inputs want local time without a zone. */
function toLocalInput(iso: string) {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

interface Props {
  /** Present when editing; absent when creating. */
  event?: EventItem;
  onSubmit: (input: Partial<EventInput>) => Promise<void>;
}

export function EventForm({ event, onSubmit }: Props) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setError("");
    setBusy(true);
    try {
      await onSubmit({
        code: data.code,
        name: data.name,
        venue: data.venue,
        category: data.category as EventInput["category"],
        startsAt: new Date(data.startsAt).toISOString(),
        price: Number(data.price),
        // Seats are only set on creation; later changes go through "Add seats".
        ...(event ? {} : { seatsAvailable: Number(data.seatsAvailable) }),
      });
    } catch (cause) {
      setError((cause as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-3.5 sm:grid-cols-2">
      {error && <div className="sm:col-span-2"><Alert>{error}</Alert></div>}
      <Field label="Event code" name="code" required defaultValue={event?.code} />
      <Field label="Event name" name="name" required defaultValue={event?.name} />
      <Field label="Venue" name="venue" required defaultValue={event?.venue} />
      <label className="block text-sm font-medium text-ink/85">
        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-ink/70 uppercase">Category</span>
        <select name="category" className={`${control} capitalize`} defaultValue={event?.category ?? CATEGORIES[0]}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <Field label="Date and time" name="startsAt" type="datetime-local" required defaultValue={event && toLocalInput(event.startsAt)} />
      <Field label="Ticket price" name="price" type="number" min={0} step="0.01" required defaultValue={event?.price} />
      {!event && <Field label="Seats available" name="seatsAvailable" type="number" min={0} step={1} required />}
      <button className={`${primary} mt-2 sm:col-span-2`} disabled={busy}>
        {busy && <Spinner />}
        <span>Save event</span>
      </button>
    </form>
  );
}
