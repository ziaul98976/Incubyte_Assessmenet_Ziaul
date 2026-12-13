import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";

/** Loads a GET resource; `reload` refreshes it while keeping the old data on screen. */
export function useResource<T>(path: string) {
  const { api } = useAuth();
  const [state, setState] = useState<{ data?: T; error?: string }>({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let stale = false; // ignore responses that arrive after a newer request
    api<T>(path).then(
      (data) => !stale && setState({ data }),
      (cause: Error) => !stale && setState({ error: cause.message }),
    );
    return () => {
      stale = true;
    };
  }, [api, path, version]);

  return { ...state, reload: useCallback(() => setVersion((v) => v + 1), []) };
}
