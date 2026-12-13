import type { FormEvent } from "react";
import { CATEGORIES } from "../types";
import { control, Field, primary, secondary } from "./ui";

/** Turns a local calendar day into the instant it begins or ends, so results match what the user sees. */
const toInstant = (day: string, time: string) => new Date(`${day}T${time}`).toISOString();

function toQuery(form: HTMLFormElement): string {
  const query = new URLSearchParams();
  for (const [key, value] of new FormData(form) as Iterable<[string, string]>) {
    if (!value) continue;
    if (key === "from") query.set(key, toInstant(value, "00:00:00"));
    else if (key === "to") query.set(key, toInstant(value, "23:59:59.999"));
    else query.set(key, value);
  }
  return query.toString();
}

export function SearchFilters({ onSearch }: { onSearch: (query: string) => void }) {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSearch(toQuery(e.currentTarget));
  }

  return (
    <form onSubmit={submit} onReset={() => onSearch("")} aria-label="Search events" className="mb-10 grid grid-cols-2 gap-3 rounded-3xl bg-white/70 p-5 md:grid-cols-4">
      <Field label="Name" name="name" placeholder="Any event" />
      <Field label="Venue" name="venue" placeholder="Any venue" />
      <label className="block text-sm font-medium">
        <span className="mb-1.5 block">Category</span>
        <select name="category" className={`${control} capitalize`}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <div className="hidden md:block" />
      <Field label="From" name="from" type="date" />
      <Field label="To" name="to" type="date" />
      <Field label="Min price" name="minPrice" type="number" min={0} step="0.01" />
      <Field label="Max price" name="maxPrice" type="number" min={0} step="0.01" />
      <div className="col-span-full flex justify-end gap-2">
        <button type="reset" className={secondary}>Clear</button>
        <button className={primary}>Search</button>
      </div>
    </form>
  );
}
