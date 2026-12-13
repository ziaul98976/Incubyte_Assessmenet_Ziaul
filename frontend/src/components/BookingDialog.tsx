import { useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthContext";
import { formatDateTime, formatPrice } from "../lib/format";
import type { EventItem } from "../types";
import { Modal } from "./Modal";
import { Alert, Field, primary } from "./ui";

interface Props {
  event: EventItem;
  onClose: () => void;
  onBooked: (tickets: number) => void;
}

export function BookingDialog({ event, onClose, onBooked }: Props) {
  const { api } = useAuth();
  const [value, setValue] = useState("1");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const tickets = Number(value);
  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= event.seatsAvailable;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api(`/events/${event.id}/book`, { method: "POST", body: { tickets } });
      onBooked(tickets);
    } catch (cause) {
      setError((cause as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={event.name} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-ink/65">{formatDateTime(event.startsAt)} · {event.venue}</p>
        {error && <Alert>{error}</Alert>}
        <Field label="Number of tickets" type="number" min={1} max={event.seatsAvailable} step={1} required value={value} onChange={(e) => setValue(e.target.value)} />
        <p className="font-display text-2xl font-extrabold">Total {formatPrice(valid ? tickets * event.price : 0)}</p>
        <button className={`${primary} w-full`} disabled={!valid || busy}>Confirm booking</button>
      </form>
    </Modal>
  );
}
