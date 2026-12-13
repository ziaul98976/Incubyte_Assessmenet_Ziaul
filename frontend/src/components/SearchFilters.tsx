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
    <form
      onSubmit={submit}
      onReset={() => onSearch("")}
      aria-label="Search events"
      className="mb-10 rounded-3xl border border-ink/10 bg-white/85 p-5 shadow-[0_12px_35px_-20px_rgb(29_24_54/0.25)] backdrop-blur-sm sm:p-6"
    >
      <div className="mb-4 flex items-center gap-2 text-xs font-bold tracking-[0.15em] text-ink/55 uppercase">
        <svg className="size-4 text-accent" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
            clipRule="evenodd"
          />
        </svg>
        <span>Filter events</span>
      </div>

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        <Field label="Name" name="name" placeholder="Any event" />
        <Field label="Venue" name="venue" placeholder="Any venue" />
        <label className="block text-sm font-medium text-ink/85">
          <span className="mb-1.5 block text-xs font-semibold tracking-wide text-ink/70 uppercase">Category</span>
          <select name="category" className={`${control} capitalize`}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <div className="hidden md:block" />
        <Field label="From" name="from" type="date" />
        <Field label="To" name="to" type="date" />
        <Field label="Min price" name="minPrice" type="number" min={0} step="0.01" placeholder="0" />
        <Field label="Max price" name="maxPrice" type="number" min={0} step="0.01" placeholder="Any" />
      </div>

      <div className="mt-5 flex justify-end gap-2.5 border-t border-ink/8 pt-4">
        <button type="reset" className={secondary}>Clear</button>
        <button className={primary}>Search</button>
      </div>
    </form>
  );
}
