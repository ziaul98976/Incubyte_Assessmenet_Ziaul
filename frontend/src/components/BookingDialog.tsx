import { useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthContext";
import { formatDateTime, formatPrice, plural } from "../lib/format";
import type { EventItem } from "../types";
import { Modal } from "./Modal";
import { Alert, Field, primary, Spinner } from "./ui";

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
      <form onSubmit={submit} className="space-y-5">
        <div className="rounded-2xl border border-ink/10 bg-white/80 p-4 text-sm">
          <p className="font-medium text-ink">{formatDateTime(event.startsAt)} · {event.venue}</p>
          <p className="mt-1 text-xs text-ink/60">
            {formatPrice(event.price)} per ticket · {plural(event.seatsAvailable, "seat")} available
          </p>
        </div>
        {error && <Alert>{error}</Alert>}
        <Field
          label="Number of tickets"
          type="number"
          min={1}
          max={event.seatsAvailable}
          step={1}
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <div className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white px-4 py-3.5">
          <span className="text-xs font-semibold tracking-wider text-ink/55 uppercase">Amount due</span>
          <p className="font-display text-2xl font-extrabold text-ink">
            Total {formatPrice(valid ? tickets * event.price : 0)}
          </p>
        </div>
        <button className={`${primary} w-full`} disabled={!valid || busy}>
          {busy && <Spinner />}
          <span>Confirm booking</span>
        </button>
      </form>
    </Modal>
  );
}
