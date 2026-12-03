"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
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
  grant: { label: "Pack bought", cls: "text-emerald-800" },
  credit: { label: "Credit added", cls: "text-emerald-800" },
  debit: { label: "Verdict unlocked", cls: "text-zinc-900" },
  refund: { label: "Refunded", cls: "text-sky-800" },
  clawback: { label: "Pack refunded", cls: "text-amber-800" },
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
    <div className="min-h-full bg-zinc-50 text-zinc-900">
      <SiteHeader />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        {lastCall && (
          <Link href={lastCall} className="text-sm text-zinc-600 hover:text-zinc-900">
            ← Back to your call
          </Link>
        )}

        <section>
          <h1 className="text-2xl font-semibold">Credits</h1>
          <p className="mt-1 text-sm text-zinc-600">
            One credit unlocks one verdict. No subscription. <span className="font-medium text-zinc-900">Can&apos;t verify it? Your credit comes back.</span>
          </p>
          <p className="mt-1 text-xs text-zinc-500">Credits belong to the whole workspace; only the workspace manager can buy them.</p>
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          {(Object.keys(PACKS) as Pack[]).map((p) => (
            <div key={p} className={`flex flex-col rounded-xl border bg-white p-4 ${p === "p10" ? "border-zinc-900" : "border-zinc-200"}`}>
              <div className="text-sm text-zinc-500">{PACK_COPY[p].name}</div>
              <div className="mt-1 text-2xl font-semibold">{eur(PACKS[p].priceEur)}</div>
              <div className="h-5 text-sm text-emerald-800">{PACK_COPY[p].perCheck ?? "€5 per check"}</div>
              <button
                onClick={() => buy(p)}
                disabled={buying !== null}
                className="mt-4 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {buying === p ? "Opening checkout…" : `Buy ${PACKS[p].credits} credit${PACKS[p].credits > 1 ? "s" : ""}`}
              </button>
            </div>
          ))}
        </section>
        <p className="-mt-3 text-xs text-zinc-500">
          Payments by CREEM, in test mode: pay with the test card <span className="font-mono">{CREEM_TEST_CARD}</span>, any future date and
          any CVC. Prices include VAT.
        </p>
        {buyError && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {buyError}
          </p>
        )}

        <section className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-base font-semibold">Usage</h2>
            <div className="text-sm">
              Balance: <span className="font-semibold">{data?.balance ?? "…"}</span>
              <button onClick={load} className="ml-3 text-zinc-500 underline hover:text-zinc-900">
                refresh
              </button>
            </div>
          </div>
          {data?.offline && (
            <p role="status" className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900">
              Offline demo ledger: CREEM can&apos;t be reached from here, so these demo credits are kept on this server and buying is
              paused until the network is back.
            </p>
          )}
          <p className="mt-1 text-xs text-zinc-500">
            {data?.offline ? "Every unlock and refund, from the offline demo ledger." : "Read live from CREEM's credit ledger: every pack, unlock and refund."}
            {data?.invoices && (
              <>
                {" "}
                <a href="/api/credits/invoices" target="_blank" rel="noopener noreferrer" className="underline hover:text-zinc-900">
                  Invoices and receipts
                </a>{" "}
                (CREEM customer portal: add your company name and address to an invoice).
              </>
            )}
          </p>

          {loadError && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">Couldn&apos;t load your credits: {loadError}</p>}
          {data && data.entries.length === 0 && <p className="mt-3 text-sm text-zinc-500">No activity yet.</p>}
          {data && data.entries.length > 0 && (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-wide text-zinc-500">
                  <tr>
                    <th className="py-2 pr-3 font-medium">When</th>
                    <th className="py-2 pr-3 font-medium">What</th>
                    <th className="py-2 pr-3 font-medium">For</th>
                    <th className="py-2 text-right font-medium">Credits</th>
                  </tr>
                </thead>
                <tbody>
                  {data.entries.map((e) => (
                    <tr key={e.id} className="border-t border-zinc-100">
                      <td className="py-2 pr-3 whitespace-nowrap text-zinc-600">{fmtDateTime(e.createdAt)}</td>
                      <td className={`py-2 pr-3 ${KIND[e.kind]?.cls ?? ""}`}>{KIND[e.kind]?.label ?? e.kind}</td>
                      <td className={e.label ? "py-2 pr-3 text-zinc-700" : "py-2 pr-3 font-mono text-xs text-zinc-600"} title={e.reference ?? undefined}>
                        {e.label ?? what(e.reference)}
                      </td>
                      <td className={`py-2 text-right font-medium tabular-nums ${e.side === "credit" ? "text-emerald-800" : "text-zinc-900"}`}>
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
