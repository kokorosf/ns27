"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CallMeta } from "@/components/call-meta";
import { Progress } from "@/components/progress";
import { WatchCall } from "@/components/watch-call";
import { Src } from "@/components/verdict/parts";
import { VerdictCard } from "@/components/verdict/verdict-card";
import { CREEM_TEST_CARD, PACKS, type Pack, type Verdict, type VerdictCheckResponse, type VerdictResponse } from "@/lib/types";
import { announceBalance, callHref, saveLastCall, useStoredCall, useStoredScan } from "@/lib/ui/session";

const VERDICT_STEPS = [
  "Taking one credit…",
  "Reading the call's rules on the funder's page…",
  "Reading last round's results…",
  "Comparing the company with past winners…",
  "Estimating the effort…",
  "Checking every quote against its page…",
];

const INSIDE = [
  ["Verdict", "apply, apply with fixes, or don't apply yet, with € per hour of writing"],
  ["Rules", "each one quoted from the funder's page, marked ✓ ✗ or ? for this company"],
  ["Client questions", "for each rule the website can't settle, the question to ask the client; the answers update the verdict"],
  ["Odds", "last round's funnel, applied → interviewed → funded, with the rate at each stage"],
  ["Winners like you", "the closest past winners and the path they took, and what past winners sell and to whom, read from their own sites"],
  ["What changed", "rule changes since the call's previous edition, quoted before and now"],
  ["Effort", "estimated hours with the working shown, and the effective deadline"],
] as const;

type State =
  | { kind: "locked" }
  | { kind: "loading" }
  | { kind: "unlocked"; verdict: Verdict }
  | { kind: "no_credits" }
  | { kind: "refunded"; reason: string }
  | { kind: "limit"; member: string; used: number; limit: number }
  | { kind: "error"; reason: string };

/** POST the unlock (one credit, unless already paid) and map the answer to the card's state. */
async function requestUnlock(callId: string, companyUrl: string): Promise<State> {
  try {
    const res = await fetch(`/api/calls/${encodeURIComponent(callId)}/verdict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyUrl }),
    });
    const data = (await res.json()) as VerdictResponse;
    if (typeof data.balance === "number") announceBalance(data.balance);
    if (data.status === "unlocked") return { kind: "unlocked", verdict: data.verdict };
    if (data.status === "insufficient_credits") return { kind: "no_credits" };
    if (data.status === "refunded") return { kind: "refunded", reason: data.reason };
    if (data.status === "limit_reached") return { kind: "limit", member: data.member, used: data.used, limit: data.limit };
    return { kind: "error", reason: data.reason };
  } catch {
    return { kind: "error", reason: "We couldn't reach the server." };
  }
}

/** "Buy and unlock": a CREEM checkout that comes back to this call page, which then unlocks it (see autoUnlock). */
function BuyAndUnlock({ callId, companyUrl }: { callId: string; companyUrl: string }) {
  const [buying, setBuying] = useState<Pack | null>(null);
  const [err, setErr] = useState<string | null>(null);
  async function buy(pack: Pack) {
    setBuying(pack);
    setErr(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pack, next: `${callHref(callId, companyUrl)}&unlock=1` }),
      });
      const d = (await res.json()) as { checkoutUrl?: string; error?: string };
      if (!res.ok || !d.checkoutUrl) throw new Error(d.error ?? "Could not start the checkout");
      window.location.assign(d.checkoutUrl); // CREEM's hosted checkout; it comes back here and unlocks
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not start the checkout");
      setBuying(null);
    }
  }
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
      <p>You have no credits left. Buy a pack: you come straight back here and this verdict opens.</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          onClick={() => buy("p10")}
          disabled={buying !== null}
          className="rounded-lg bg-zinc-900 px-3 py-1.5 font-medium text-white disabled:cursor-wait disabled:opacity-50"
        >
          {buying === "p10" ? "Opening checkout…" : `Buy ${PACKS.p10.credits} credits (€${PACKS.p10.priceEur}) and unlock`}
        </button>
        <button
          onClick={() => buy("p1")}
          disabled={buying !== null}
          className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-medium disabled:cursor-wait disabled:opacity-50"
        >
          {buying === "p1" ? "Opening checkout…" : `Buy 1 (€${PACKS.p1.priceEur}) and unlock`}
        </button>
        <Link href="/credits" className="underline">
          All packs
        </Link>
      </div>
      <p className="mt-2 text-xs text-amber-800">
        CREEM test mode: card <span className="font-mono">{CREEM_TEST_CARD}</span>, any future date, any CVC.
      </p>
      {err && <p className="mt-2 text-red-800">{err}</p>}
    </div>
  );
}

export function CallView({ callId, companyUrl, autoUnlock = false }: { callId: string; companyUrl: string; autoUnlock?: boolean }) {
  const call = useStoredCall(callId);
  const scan = useStoredScan();
  const companyName = scan && scan.company.url === companyUrl ? scan.company.name : null;
  const [state, setState] = useState<State>({ kind: "locked" });
  const inFlight = useRef(false);

  // Remember this page so the checkout return page can bring the user back to it.
  useEffect(() => {
    saveLastCall(callHref(callId, companyUrl));
  }, [callId, companyUrl]);

  // Already paid for this call + company? Open it straight away. The server checks; this never takes a credit.
  // Back from "buy and unlock" (?unlock=1, only after a completed payment): unlock it once. A repeat is free on the
  // server (already paid → stored verdict), and the flag is dropped from the address so a refresh doesn't ask again.
  useEffect(() => {
    if (!companyUrl) return;
    let cancelled = false;
    fetch(`/api/calls/${encodeURIComponent(callId)}/verdict?companyUrl=${encodeURIComponent(companyUrl)}`, { cache: "no-store" })
      .then((r) => r.json() as Promise<VerdictCheckResponse>)
      .then(async (d) => {
        if (cancelled) return;
        if (d.status === "unlocked") {
          setState((s) => (s.kind === "locked" ? { kind: "unlocked", verdict: d.verdict } : s));
          return;
        }
        if (!autoUnlock || inFlight.current) return;
        window.history.replaceState(null, "", callHref(callId, companyUrl));
        inFlight.current = true;
        setState({ kind: "loading" });
        const next = await requestUnlock(callId, companyUrl);
        inFlight.current = false;
        setState(next); // even if the effect re-ran meanwhile: otherwise the page stays on "Building the verdict…"
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [callId, companyUrl, autoUnlock]);

  async function unlock() {
    if (inFlight.current || !companyUrl) return; // one request at a time: a double click must not cost two credits
    inFlight.current = true;
    setState({ kind: "loading" });
    const next = await requestUnlock(callId, companyUrl);
    inFlight.current = false;
    setState(next);
  }

  const busy = state.kind === "loading";

  return (
    <>
      <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
        ← All calls{companyName ? ` for ${companyName}` : ""}
      </Link>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h1 className="text-xl font-semibold">{call?.title ?? callId}</h1>
        {call ? (
          <>
            <CallMeta call={call} />
            <p className="mt-2 text-sm text-zinc-700">{call.fitReason}</p>
            <p className="mt-2 text-sm">
              <Src href={call.url}>Official call page</Src>
            </p>
          </>
        ) : (
          <p className="mt-1 text-sm text-zinc-500">Scan the company again on the first page to see this call&apos;s free details.</p>
        )}
        {!companyUrl && <p className="mt-2 text-sm text-red-700">No company given. Start from the scan on the first page.</p>}
      </section>

      <WatchCall callId={callId} notOpenYet={Boolean(call?.recurring?.nextExpected && !call.deadline)} />

      {state.kind === "unlocked" ? (
        <VerdictCard call={call} v={state.verdict} />
      ) : (
        <section className="rounded-xl border border-zinc-900 bg-white p-5">
          <h2 className="text-base font-semibold">What the verdict card shows</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {INSIDE.map(([k, v]) => (
              <li key={k} className="flex gap-2">
                <span className="select-none text-zinc-400" aria-hidden>
                  🔒
                </span>
                <span>
                  <span className="font-medium">{k}:</span> <span className="text-zinc-600">{v}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={unlock}
              disabled={busy || !companyUrl}
              className="rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white disabled:cursor-wait disabled:opacity-50"
            >
              {busy ? "Building the verdict…" : state.kind === "error" ? "Try again" : "Unlock for 1 credit"}
            </button>
            <span className="text-sm text-zinc-500">Can&apos;t verify it? Your credit comes back.</span>
          </div>

          <div className="mt-4 space-y-3">
            <Progress steps={VERDICT_STEPS} active={busy} />
            {state.kind === "no_credits" && <BuyAndUnlock callId={callId} companyUrl={companyUrl} />}
            {state.kind === "refunded" && (
              <p className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
                {state.reason || "We couldn't verify this verdict, so your credit was refunded."}
              </p>
            )}
            {state.kind === "limit" && (
              <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                {state.member} has used {state.used} of {state.limit} verdicts this month. No credit was taken. Ask the workspace manager to
                raise the limit on the{" "}
                <Link href="/workspace" className="font-semibold underline">
                  workspace page
                </Link>
                .
              </p>
            )}
            {state.kind === "error" && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                Something went wrong: {state.reason}
              </p>
            )}
          </div>
        </section>
      )}
    </>
  );
}
