import { vi } from "vitest";

export interface Call {
  method: string;
  path: string;
  body?: any;
  auth?: string;
}

type Reply = [status: number, body?: unknown];

/** Replaces `fetch` with a tiny in-memory router and records every request. */
export function fakeApi(routes: Record<string, Reply | ((call: Call) => Reply)>) {
  const calls: Call[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => {
    const call: Call = {
      method: init.method ?? "GET",
      path: url,
      body: init.body ? JSON.parse(init.body as string) : undefined,
      auth: (init.headers as Record<string, string>)?.Authorization,
    };
    calls.push(call);
    const route = routes[`${call.method} ${url.split("?")[0]}`];
    const [status, body] = typeof route === "function" ? route(call) : (route ?? [404, {}]);
    return new Response(status === 204 ? null : JSON.stringify(body), { status });
  });
  return calls;
}
