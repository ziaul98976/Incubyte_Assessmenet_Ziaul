import { useState, type FormEvent } from "react";
import { Alert, Field, primary, Spinner } from "./ui";

export function AddSeatsForm({ onSubmit }: { onSubmit: (seats: number) => Promise<void> }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSubmit(Number(new FormData(e.currentTarget).get("seats")));
    } catch (cause) {
      setError((cause as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <Alert>{error}</Alert>}
      <Field label="Seats to add" name="seats" type="number" min={1} step={1} required />
      <button className={`${primary} w-full`} disabled={busy}>
        {busy && <Spinner />}
        <span>Add</span>
      </button>
    </form>
  );
}
