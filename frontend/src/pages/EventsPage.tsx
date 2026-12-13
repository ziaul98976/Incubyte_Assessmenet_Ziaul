import { useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import { PageTitle } from "../components/ui";

export function EventsPage() {
  const { api } = useAuth();
  useEffect(() => {
    api("/events").catch(() => {});
  }, [api]);
  return <PageTitle title="Upcoming events" />;
}
