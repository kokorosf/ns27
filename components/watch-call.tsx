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
/** variant "panel": a section of the verdict card's side panel; "box": a card of its own under the locked card. */
export function WatchCall({ callId, notOpenYet, variant = "box" }: { callId: string; notOpenYet: boolean; variant?: "box" | "panel" }) {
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
    <section className={variant === "panel" ? "py-4" : "rounded-xl border border-line bg-white px-6 py-5"}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className={variant === "panel" ? "label-caps" : "text-lg font-bold"}>{watching ? "Watching this call" : "Watch this call"}</h2>
        <span className="text-[15px] text-ink-3">free · checked daily with Keenable Monitors</span>
        {!watching && state.kind !== "checking" && (
          <button
            onClick={start}
            disabled={state.kind === "starting"}
            className={`min-h-11 rounded-lg border-[1.5px] border-ink bg-white px-4 text-[15px] font-semibold hover:bg-wash disabled:cursor-wait disabled:opacity-50 ${variant === "panel" ? "order-last" : "ml-auto"}`}
          >
            {state.kind === "starting" ? "Setting up…" : state.kind === "error" ? "Try again" : "Watch this call"}
          </button>
        )}
      </div>

      {!watching && state.kind !== "error" && (
        <p className="mt-2 text-base text-ink-2">
          {notOpenYet
            ? "This call isn't open yet. We'll watch the funder's site and tell you when the next edition is announced, and when the deadline, rules or budget change."
            : "We'll tell you when the deadline, rules or budget on the call page change."}
        </p>
      )}
      {state.kind === "checking" && <p className="mt-2 text-base text-ink-3">Checking whether this call is watched…</p>}
      {state.kind === "error" && (
        <p role="alert" className="mt-2 rounded-lg border border-fail/30 bg-fail-soft p-3 text-base text-fail">
          Watching isn&apos;t available right now: {state.reason}
        </p>
      )}

      {state.kind === "ready" && watching && (
        <div className="mt-3 space-y-3 text-base">
          <ul className="space-y-1">
            {state.data.monitors.map((m) => (
              <li key={m.id} className="flex gap-2">
                <span aria-hidden className="text-pass">●</span>
                <span>
                  {m.what} <span className="text-sm text-ink-3">({m.status})</span>
                </span>
              </li>
            ))}
          </ul>
          {state.data.updates.length === 0 ? (
            <p className="text-ink-3">No updates yet. The first check runs within a day.</p>
          ) : (
            <ul className="divide-y divide-line rounded-lg border border-line">
              {state.data.updates.map((u, i) => (
                <li key={i} className="flex flex-wrap items-baseline gap-2 px-3 py-2">
                  <span className="rounded bg-wash px-1.5 text-sm text-ink-2">{u.kind === "page" ? "Call page changed" : "New page"}</span>
                  <span className="min-w-0 flex-1">{u.url ? <Src href={u.url}>{u.title}</Src> : u.title}</span>
                  {u.at && <span className="font-mono text-sm text-ink-3">{fmtDateTime(u.at)}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
