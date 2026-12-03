"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BALANCE_EVENT } from "@/lib/ui/session";
import { ActingAs } from "@/components/acting-as";

/** Top bar on every screen: name, pitch line and the credit balance (links to /credits). */
export function SiteHeader() {
  const [balance, setBalance] = useState<number | null>(null);
  const [unavailable, setUnavailable] = useState(false);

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
      setBalance((e as CustomEvent<number>).detail);
      setUnavailable(false);
    };
    window.addEventListener(BALANCE_EVENT, onBalance);
    return () => {
      alive = false;
      window.removeEventListener(BALANCE_EVENT, onBalance);
    };
  }, []);

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="min-w-0">
          <div className="text-lg font-semibold">Grant Verdict</div>
          <div className="truncate text-sm text-zinc-500">Eligibility tells you if you can apply. Past winners tell you if you should.</div>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
        <ActingAs />
        <Link
          href="/credits"
          className="shrink-0 rounded-full border border-zinc-200 px-3 py-1 text-sm hover:border-zinc-900"
          title="Buy credits and see your usage"
        >
          {unavailable ? (
            <span className="text-zinc-500">Credits unavailable</span>
          ) : (
            <>
              Credits: <span className="font-semibold">{balance ?? "…"}</span>
            </>
          )}
        </Link>
        </div>
      </div>
    </header>
  );
}
