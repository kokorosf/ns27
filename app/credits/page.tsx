"use client";

import { ArrowLeft, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CountUp } from "@/components/motion/count-up";
import { SiteHeader } from "@/components/site-header";
import { CREEM_TEST_CARD, PACKS, type CreditEntry, type CreditsResponse, type Pack } from "@/lib/types";
import { eur, fmtDateTime } from "@/lib/ui/format";
import { announceBalance, useLastCall } from "@/lib/ui/session";

// C4: credit packs (CREEM checkout) and the usage table: every CREEM credit, debit and refund.

const PACK_COPY: Record<Pack, { name: string; perCheck: string | null }> = {
  p1: { name: "1 check", perCheck: null },
  p10: { name: "10 checks", perCheck: "€4 per check" },
  p50: { name: "50 checks", perCheck: "€3 per check" },
};

const KIND: Record<CreditEntry["kind"], { label: string; cls: string }> = {
  grant: { label: "Pack bought", cls: "font-semibold text-pass" },
  credit: { label: "Credit added", cls: "font-semibold text-pass" },
  debit: { label: "Verdict unlocked", cls: "text-ink" },
  refund: { label: "↺ Refunded", cls: "font-semibold text-brand" },
  clawback: { label: "Pack refunded", cls: "font-semibold text-fail" },
};

/** "unlock:eic-challenge-smart-cities" → "eic-challenge-smart-cities"; leaves anything else as it is. */
function what(ref: string | null): string {
  if (!ref) return "";
  const m = /^(?:unlock|refund|grant|pack):(.+)$/.exec(ref);
  return m ? m[1] : ref;
}

/** GET /api/credits: the balance and CREEM's entries, or the reason they couldn't be read. */
async function fetchCredits(): Promise<CreditsResponse | { error: string }> {
  try {
    const res = await fetch("/api/credits", { cache: "no-store" });
    const d = await res.json();
    if (!res.ok) return { error: d.error ?? "CREEM is unavailable" };
    return d as CreditsResponse;
  } catch (err) {
    return { error: err instanceof Error ? err.message : "CREEM is unavailable" };
  }
}

export default function CreditsPage() {
  const [data, setData] = useState<CreditsResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [buying, setBuying] = useState<Pack | null>(null);
  const [buyError, setBuyError] = useState<string | null>(null);
  const lastCall = useLastCall();

  const load = useCallback(() => {
    fetchCredits().then((r) => {
      if ("error" in r) return setLoadError(r.error);
      setData(r);
      setLoadError(null);
      announceBalance(r.balance);
    });
  }, []);

  useEffect(load, [load]);

  async function buy(pack: Pack) {
    if (buying) return;
    setBuying(pack);
    setBuyError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pack }),
      });
      const d = await res.json();
      if (!res.ok || !d.checkoutUrl) throw new Error(d.error ?? "Could not start the checkout");
      window.location.assign(d.checkoutUrl); // CREEM's hosted checkout
    } catch (err) {
      setBuyError(err instanceof Error ? err.message : "Could not start the checkout");
      setBuying(null);
    }
  }

  return (
    <div className="min-h-full bg-ground text-ink">
      <SiteHeader />
      <main className="mx-auto flex max-w-[1040px] flex-col gap-9 px-5 pt-6 pb-20 sm:px-8">
        <div className="animate-rise">
          {lastCall && (
            <Link href={lastCall} className="inline-flex min-h-11 items-center gap-1.5 text-base text-ink-2 hover:text-ink">
              <ArrowLeft aria-hidden className="size-4" />
              Back to your call
            </Link>
          )}
          <h1 className="mt-2 font-display text-5xl leading-none font-extrabold tracking-[-0.03em]">Credits</h1>
          <p className="mt-2 text-[19px] text-ink-2">One credit unlocks one verdict. No subscription.</p>
          <p className="mt-1 text-[15px] text-ink-3">Credits belong to the whole workspace; only the workspace manager can buy them.</p>
        </div>

        <div className="flex animate-rise items-center gap-3.5 rounded-xl bg-ink px-6 py-5 text-white shadow-[0_24px_48px_-28px_rgb(0_0_0/0.5)] [animation-delay:90ms]">
          <RotateCcw aria-hidden className="size-7 shrink-0 animate-spin-back text-verdict-apply" strokeWidth={2.4} />
          <span className="font-display text-2xl font-bold tracking-tight sm:text-[26px]">Can&apos;t verify it? Your credit comes back.</span>
        </div>

        <div>
          <section className="grid gap-4 sm:grid-cols-3">
            {(Object.keys(PACKS) as Pack[]).map((p, i) => {
              const featured = p === "p10";
              return (
                <div
                  key={p}
                  style={{ "--i": i, "--d": "180ms" } as React.CSSProperties}
                  className={`stagger flex animate-rise flex-col gap-1 rounded-xl p-6 transition-[transform,box-shadow] duration-300 ease-[var(--ease-arrive)] hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgb(0_0_0/0.35)] ${
                    featured ? "border-2 border-brand bg-brand-soft" : "border border-line-strong bg-white"
                  }`}
                >
                  <span className={`label-caps ${featured ? "text-brand" : ""}`}>{PACK_COPY[p].name}</span>
                  <span className="figure-num text-[52px] font-extrabold">{eur(PACKS[p].priceEur)}</span>
                  <span className={PACK_COPY[p].perCheck ? "font-semibold text-pass" : "text-ink-3"}>{PACK_COPY[p].perCheck ?? "€5 per check"}</span>
                  <button
                    onClick={() => buy(p)}
                    disabled={buying !== null}
                    className={`mt-4 min-h-[52px] rounded-lg px-5 text-[17px] font-semibold disabled:cursor-wait disabled:opacity-50 ${
                      featured ? "bg-brand text-white hover:bg-brand-dark" : "border-[1.5px] border-ink bg-white text-ink hover:bg-wash"
                    }`}
                  >
                    {buying === p ? "Opening checkout…" : `Buy ${PACKS[p].credits} credit${PACKS[p].credits > 1 ? "s" : ""}`}
                  </button>
                </div>
              );
            })}
          </section>
          <p className="mt-3 text-sm text-ink-3">
            Payments by CREEM, in test mode: pay with the test card <span className="font-mono font-semibold text-ink">{CREEM_TEST_CARD}</span>, any
            future date and any CVC. Prices include VAT.
          </p>
          {buyError && (
            <p role="alert" className="mt-3 rounded-xl border border-fail/30 bg-fail-soft px-5 py-4 text-base text-ink">
              <b className="text-fail">Checkout failed:</b> {buyError}
            </p>
          )}
        </div>

        <section>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
            <div>
              <h2 className="font-display text-[28px] font-bold tracking-tight">Usage</h2>
              <p className="text-[15px] text-ink-3">
                {data?.offline ? "Every unlock and refund, from the offline demo ledger." : "Read live from CREEM's credit ledger: every pack, unlock and refund."}
                {data?.invoices && (
                  <>
                    {" "}
                    <a href="/api/credits/invoices" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline hover:text-brand-dark">
                      Invoices and receipts
                    </a>{" "}
                    (CREEM customer portal: add your company name and address to an invoice).
                  </>
                )}
              </p>
            </div>
            <div className="flex items-baseline gap-3.5">
              <span className="label-caps">Balance</span>
              <span className="figure-num text-[44px] font-extrabold">{data ? <CountUp value={data.balance} duration={700} /> : "…"}</span>
              <button onClick={load} className="min-h-10 rounded-lg border border-line-strong px-3 text-[15px] font-medium hover:border-ink">
                Refresh
              </button>
            </div>
          </div>
          {data?.offline && (
            <p role="status" className="mt-3 rounded-xl border-[1.5px] border-unclear bg-unclear-soft px-5 py-3 text-[15px] text-ink">
              Offline demo ledger: CREEM can&apos;t be reached from here, so these demo credits are kept on this server and buying is
              paused until the network is back.
            </p>
          )}

          {loadError && (
            <p role="alert" className="mt-4 rounded-xl border border-fail/30 bg-fail-soft px-5 py-4 text-base text-ink">
              Couldn&apos;t load your credits: {loadError}
            </p>
          )}
          {data && data.entries.length === 0 && <p className="mt-4 text-[17px] text-ink-3">No activity yet.</p>}
          {data && data.entries.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-base">
                <thead className="text-left">
                  <tr>
                    <th className="label-caps py-2.5 pr-3">When</th>
                    <th className="label-caps py-2.5 pr-3">What</th>
                    <th className="label-caps py-2.5 pr-3">For</th>
                    <th className="label-caps py-2.5 text-right">Credits</th>
                  </tr>
                </thead>
                <tbody>
                  {data.entries.map((e, i) => (
                    <tr
                      key={e.id}
                      style={{ "--i": Math.min(i, 12), "--d": "260ms" } as React.CSSProperties}
                      className="stagger animate-rise border-t border-line transition-colors hover:bg-wash"
                    >
                      <td className="py-3.5 pr-3 font-mono whitespace-nowrap text-ink-2">{fmtDateTime(e.createdAt)}</td>
                      <td className={`py-3.5 pr-3 ${KIND[e.kind]?.cls ?? ""}`}>{KIND[e.kind]?.label ?? e.kind}</td>
                      <td
                        className={e.label ? "py-3.5 pr-3 text-ink-2" : "py-3.5 pr-3 font-mono text-sm break-all text-ink-3"}
                        title={e.reference ?? undefined}
                      >
                        {e.label ?? what(e.reference)}
                      </td>
                      <td className={`py-3.5 text-right font-mono font-semibold tabular-nums ${e.side === "credit" ? "text-pass" : "text-ink"}`}>
                        {e.side === "credit" ? "+" : "−"}
                        {e.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
