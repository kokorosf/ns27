"use client";

import { useEffect, useRef, useState } from "react";
import type { WatchResponse } from "@/lib/types";
import { fmtDateTime } from "@/lib/ui/format";
import { Src } from "./verdict/parts";

type State =
  | { kind: "checking" }
  | { kind: "ready"; data: WatchResponse }
  | { kind: "starting" }
  | { kind: "error"; reason: string }
  | { kind: "unavailable" }; // the status check failed (no network or no Keenable key): hide the section, no red box

async function callWatch(callId: string, method: "GET" | "POST"): Promise<WatchResponse> {
  const res = await fetch(`/api/calls/${encodeURIComponent(callId)}/watch`, { method });
  const body = (await res.json().catch(() => ({}))) as WatchResponse & { error?: string };
  if (!res.ok) throw new Error(body.error ?? `Watch request failed (${res.status})`);
  return body;
}

const reason = (e: unknown) => (e instanceof Error ? e.message : "We couldn't reach the server.");

/** "Watch this call": Keenable Monitors on the call page and on the funder's site for the next edition. Free, no credit. */
export function WatchCall({ callId, notOpenYet }: { callId: string; notOpenYet: boolean }) {
  const [state, setState] = useState<State>({ kind: "checking" });
  const inFlight = useRef(false);

  useEffect(() => {
    let alive = true;
    callWatch(callId, "GET")
      .then((data) => alive && setState({ kind: "ready", data }))
      .catch(() => alive && setState({ kind: "unavailable" }));
    return () => {
      alive = false;
    };
  }, [callId]);

  async function start() {
    if (inFlight.current) return; // the route is idempotent, but one click should still make one request
    inFlight.current = true;
    setState({ kind: "starting" });
    try {
      setState({ kind: "ready", data: await callWatch(callId, "POST") });
    } catch (e) {
      setState({ kind: "error", reason: reason(e) });
    } finally {
      inFlight.current = false;
    }
  }

  const watching = state.kind === "ready" && state.data.watching;
  if (state.kind === "unavailable") return null; // offline demo or no Keenable key: the rest of the page works without it

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-base font-semibold">{watching ? "Watching this call" : "Watch this call"}</h2>
        <span className="text-xs text-zinc-500">free · checked daily with Keenable Monitors</span>
        {!watching && state.kind !== "checking" && (
          <button
            onClick={start}
            disabled={state.kind === "starting"}
            className="ml-auto rounded-lg border border-zinc-900 px-3 py-1.5 text-sm font-medium disabled:cursor-wait disabled:opacity-50"
          >
            {state.kind === "starting" ? "Setting up…" : state.kind === "error" ? "Try again" : "Watch this call"}
          </button>
        )}
      </div>

      {!watching && state.kind !== "error" && (
        <p className="mt-2 text-sm text-zinc-600">
          {notOpenYet
            ? "This call isn't open yet. We'll watch the funder's site and tell you when the next edition is announced, and when the deadline, rules or budget change."
            : "We'll tell you when the deadline, rules or budget on the call page change."}
        </p>
      )}
      {state.kind === "checking" && <p className="mt-2 text-sm text-zinc-500">Checking whether this call is watched…</p>}
      {state.kind === "error" && (
        <p role="alert" className="mt-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          Watching isn&apos;t available right now: {state.reason}
        </p>
      )}

      {state.kind === "ready" && watching && (
        <div className="mt-3 space-y-3 text-sm">
          <ul className="space-y-1">
            {state.data.monitors.map((m) => (
              <li key={m.id} className="flex gap-2">
                <span className="text-emerald-700">●</span>
                <span>
                  {m.what} <span className="text-xs text-zinc-500">({m.status})</span>
                </span>
              </li>
            ))}
          </ul>
          {state.data.updates.length === 0 ? (
            <p className="text-zinc-500">No updates yet. The first check runs within a day.</p>
          ) : (
            <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
              {state.data.updates.map((u, i) => (
                <li key={i} className="flex flex-wrap items-baseline gap-2 px-3 py-2">
                  <span className="rounded bg-zinc-100 px-1.5 text-xs text-zinc-600">{u.kind === "page" ? "Call page changed" : "New page"}</span>
                  <span className="min-w-0 flex-1">{u.url ? <Src href={u.url}>{u.title}</Src> : u.title}</span>
                  {u.at && <span className="text-xs text-zinc-500">{fmtDateTime(u.at)}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
