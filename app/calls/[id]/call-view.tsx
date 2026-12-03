"use client";

import { ArrowLeft, Lock, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CallMeta } from "@/components/call-meta";
import { Progress } from "@/components/progress";
import { WatchCall } from "@/components/watch-call";
import { Src } from "@/components/verdict/parts";
import { VerdictCard } from "@/components/verdict/verdict-card";
import { CREEM_TEST_CARD, PACKS, type Pack, type Verdict, type VerdictCheckResponse, type VerdictResponse } from "@/lib/types";
import { projectHref } from "@/lib/project-id";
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
    <div role="alert" className="animate-rise rounded-xl border-[1.5px] border-unclear bg-white px-5 py-4">
      <p className="text-lg font-bold">You have no credits left.</p>
      <p className="mt-0.5 text-base text-ink-2">Buy a pack: you come straight back here and this verdict opens.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <button
          onClick={() => buy("p10")}
          disabled={buying !== null}
          className="min-h-12 rounded-lg bg-brand px-5 text-[17px] font-semibold text-white hover:bg-brand-dark disabled:cursor-wait disabled:opacity-50"
        >
          {buying === "p10" ? "Opening checkout…" : `Buy ${PACKS.p10.credits} credits (€${PACKS.p10.priceEur}) and unlock`}
        </button>
        <button
          onClick={() => buy("p1")}
          disabled={buying !== null}
          className="min-h-12 rounded-lg border-[1.5px] border-ink bg-white px-5 text-[17px] font-semibold hover:bg-wash disabled:cursor-wait disabled:opacity-50"
        >
          {buying === "p1" ? "Opening checkout…" : `Buy 1 (€${PACKS.p1.priceEur}) and unlock`}
        </button>
        <Link href="/credits" className="min-h-11 content-center px-2 font-semibold text-brand underline underline-offset-2">
          All packs
        </Link>
      </div>
      <p className="mt-3 text-sm text-ink-2">
        CREEM test mode: card <span className="font-mono font-semibold text-ink">{CREEM_TEST_CARD}</span>, any future date, any CVC.
      </p>
      {err && <p className="mt-2 text-base text-fail">{err}</p>}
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
  const notOpenYet = Boolean(call?.recurring?.nextExpected && !call.deadline);

  return (
    <div className="flex flex-col gap-6">
      <Link href={companyUrl ? projectHref(companyUrl) : "/"} className="inline-flex min-h-11 w-fit items-center gap-1.5 text-base text-ink-2 hover:text-ink">
        <ArrowLeft aria-hidden className="size-4" />
        All calls{companyName ? ` for ${companyName}` : ""}
      </Link>

      <section className="max-w-[920px] animate-rise">
        {call && <div className="label-caps">{call.funder}</div>}
        <h1 className="mt-1.5 font-display text-[32px] font-bold leading-[1.1] tracking-tight sm:text-[40px]">{call?.title ?? callId}</h1>
        {call ? (
          <>
            <CallMeta call={call} />
            <p className="mt-3 text-[17px] text-ink-2">
              <span className="label-caps mr-2">Why it fits</span>
              {call.fitReason}
            </p>
            <p className="mt-2 text-[17px]">
              <Src href={call.url}>Official call page</Src>
            </p>
          </>
        ) : (
          <p className="mt-2 text-base text-ink-3">Scan the company again on the first page to see this call&apos;s free details.</p>
        )}
        {!companyUrl && <p className="mt-2 text-base font-semibold text-fail">No company given. Start from the scan on the first page.</p>}
      </section>

      {state.kind === "unlocked" ? (
        <VerdictCard call={call} v={state.verdict} aside={<WatchCall callId={callId} notOpenYet={notOpenYet} variant="panel" />} />
      ) : (
        <div className="flex max-w-[920px] flex-col gap-6">
          <section className="animate-rise overflow-hidden rounded-xl border-2 border-ink bg-white shadow-[0_24px_48px_-32px_rgb(0_0_0/0.35)] [animation-delay:120ms]">
            <div className="px-6 pt-6 pb-2 sm:px-7">
              <div className="flex items-center gap-2.5">
                <Lock key={state.kind} aria-hidden className={`size-6 ${state.kind === "no_credits" ? "animate-shake text-unclear" : ""}`} />
                <h2 className="font-display text-[28px] font-bold tracking-tight">The verdict card</h2>
              </div>
              <p className="mt-1 text-base text-ink-3">Every line is quoted from the funder&apos;s own pages and links to its source.</p>
              <ul className="mt-3">
                {INSIDE.map(([k, v], i) => (
                  <li
                    key={k}
                    className="stagger flex animate-rise flex-col gap-x-4 gap-y-0.5 border-t border-line py-3 sm:flex-row"
                    style={{ "--i": i, "--d": "220ms" } as React.CSSProperties}
                  >
                    <span className="shrink-0 font-bold sm:w-40">{k}</span>
                    <span className="text-ink-2">{v}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-4 border-t border-line bg-wash px-6 py-5 sm:px-7">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <button
                  onClick={unlock}
                  disabled={busy || !companyUrl}
                  className="min-h-14 rounded-lg bg-brand px-6 text-lg font-semibold text-white hover:bg-brand-dark disabled:cursor-wait disabled:opacity-50"
                >
                  {busy ? "Building the verdict…" : state.kind === "error" ? "Try again" : "Unlock for 1 credit"}
                </button>
                <span className="inline-flex items-center gap-2 text-[17px] font-semibold">
                  <RotateCcw aria-hidden className="size-[18px] text-pass" strokeWidth={2.4} />
                  Can&apos;t verify it? Your credit comes back.
                </span>
              </div>

              <Progress steps={VERDICT_STEPS} active={busy} />
              {state.kind === "no_credits" && <BuyAndUnlock callId={callId} companyUrl={companyUrl} />}
              {state.kind === "refunded" && (
                <div role="status" className="flex animate-rise gap-3 rounded-xl border border-brand/30 bg-brand-soft px-5 py-4 text-base text-ink">
                  <RotateCcw aria-hidden className="mt-0.5 size-5 shrink-0 animate-spin-back text-brand" />
                  <p>
                    <b>Credit refunded by CREEM.</b> {state.reason || "We couldn't verify this verdict, so your credit came back."}
                  </p>
                </div>
              )}
              {state.kind === "limit" && (
                <p role="alert" className="animate-rise rounded-xl border-[1.5px] border-unclear bg-unclear-soft px-5 py-4 text-base text-ink">
                  {state.member} has used {state.used} of {state.limit} verdicts this month. No credit was taken. Ask the workspace manager to
                  raise the limit on the{" "}
                  <Link href="/workspace" className="font-semibold text-brand underline">
                    workspace page
                  </Link>
                  .
                </p>
              )}
              {state.kind === "error" && (
                <p role="alert" className="animate-rise rounded-xl border border-fail/30 bg-fail-soft px-5 py-4 text-base text-ink">
                  <b className="text-fail">Something went wrong:</b> {state.reason} Use “Try again” above.
                </p>
              )}
            </div>
          </section>

          <WatchCall callId={callId} notOpenYet={notOpenYet} />
        </div>
      )}
    </div>
  );
}
