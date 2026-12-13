import { useState } from "react";
import { useResource } from "../api/useResource";
import { BookingDialog } from "../components/BookingDialog";
import { EventTicket } from "../components/EventTicket";
import { SearchFilters } from "../components/SearchFilters";
import { Alert, Empty, PageTitle, TicketSkeletonGrid } from "../components/ui";
import { plural } from "../lib/format";
import type { EventItem } from "../types";

export function EventsPage() {
  const [query, setQuery] = useState("");
  const { data, error, reload } = useResource<{ events: EventItem[] }>(query ? `/events/search?${query}` : "/events");
  const [selected, setSelected] = useState<EventItem>();
  const [notice, setNotice] = useState("");

  return (
    <>
      <PageTitle title="Upcoming events" eyebrow="Box office">
        Find something worth leaving the house for.
      </PageTitle>
      <SearchFilters onSearch={setQuery} />
      <div className="mb-6 space-y-3 empty:hidden">
        {notice && <Alert tone="success">{notice}</Alert>}
        {error && <Alert>{error}</Alert>}
      </div>

      {!data && !error && <TicketSkeletonGrid />}
      {data?.events.length === 0 && <Empty>{query ? "No events match your search." : "No upcoming events yet."}</Empty>}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data?.events.map((event, index) => (
          <EventTicket
            key={event.id}
            event={event}
            index={index}
            onBook={(e) => (setNotice(""), setSelected(e))}
          />
        ))}
      </div>

      {selected && (
        <BookingDialog
          event={selected}
          onClose={() => setSelected(undefined)}
          onBooked={(tickets) => {
            setNotice(`Booked ${plural(tickets, "ticket")} for ${selected.name}.`);
            setSelected(undefined);
            reload();
          }}
        />
      )}
    </>
  );
}
