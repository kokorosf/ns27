"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BALANCE_EVENT } from "@/lib/ui/session";
import { ActingAs } from "@/components/acting-as";

/** Top bar on every screen: name, pitch line and the credit balance (links to /credits). */
export function SiteHeader() {
  const [balance, setBalance] = useState<number | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [bump, setBump] = useState(0); // counts balance changes after the first load, to pulse the pill

  useEffect(() => {
    let alive = true;
    fetch("/api/credits", { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (!alive) return;
        if (!r.ok) setUnavailable(true);
        else setBalance(d.balance);
      })
      .catch(() => alive && setUnavailable(true));
    const onBalance = (e: Event) => {
      const next = (e as CustomEvent<number>).detail;
      setBalance((prev) => {
        if (prev !== null && prev !== next) setBump((b) => b + 1);
        return next;
      });
      setUnavailable(false);
    };
    window.addEventListener(BALANCE_EVENT, onBalance);
    return () => {
      alive = false;
      window.removeEventListener(BALANCE_EVENT, onBalance);
    };
  }, []);

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-3.5 text-ink">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-md bg-ink font-display text-[17px] font-extrabold text-white">
            GV
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="font-display text-[21px] font-bold tracking-tight">Grant Verdict</span>
            <span className="text-sm text-ink-3">Eligibility tells you if you can apply. Past winners tell you if you should.</span>
          </span>
        </Link>
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <ActingAs />
          <Link
            href="/credits"
            className="relative inline-flex h-10 shrink-0 items-center gap-2.5 rounded-lg bg-ink px-3.5 text-[15px] font-semibold text-white hover:bg-ink-2"
            title="Buy credits and see your usage"
          >
            {unavailable ? (
              <span>Credits unavailable</span>
            ) : (
              <>
                CREEM credits{" "}
                <span key={bump} className={`inline-block font-mono text-[17px] tabular-nums ${bump ? "animate-pop" : ""}`}>
                  {balance ?? "…"}
                </span>
                {bump > 0 && <span key={`ring-${bump}`} aria-hidden className="pointer-events-none absolute inset-0 animate-pulse-ring rounded-lg" />}
              </>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
