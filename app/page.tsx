"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { CallBadges } from "@/components/call-meta";
import { Progress } from "@/components/progress";
import { SiteHeader } from "@/components/site-header";
import type { CallSummary, ScanResponse } from "@/lib/types";
import { daysUntil, eur, fmtDate } from "@/lib/ui/format";
import { callHref, saveScan, useStoredScan } from "@/lib/ui/session";

// C2: scan screen. Paste a website → free company profile and the calls that fit. Each call opens its card on /calls/[id].

const SCAN_STEPS = [
  "Reading the website…",
  "Working out what the company does…",
  "Searching funders' own pages…",
  "Checking each call's formal rules…",
  "Picking the calls that fit…",
];

export default function Home() {
  // The last scan in this tab, so coming back from a call page shows the list instead of an empty screen.
  const stored = useStoredScan();
  const [typed, setTyped] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const url = typed ?? stored?.company.url ?? "";
  const scan = scanning || error ? null : stored;

  async function runScan(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setScanning(true);
    try {
      const target = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "The scan failed. Try again.");
      saveScan(data as ScanResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The scan failed. Try again.");
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="min-h-full bg-white text-ink">
      <SiteHeader />
      <main className="mx-auto flex max-w-[1120px] flex-col gap-8 px-5 pt-9 pb-20 sm:px-8">
        <form onSubmit={runScan} className="rounded-xl border border-line bg-white px-5 py-6 sm:px-7">
          <label htmlFor="company-url" className="mb-3.5 block font-display text-2xl font-semibold tracking-tight">
            Paste a company&apos;s website. The list of calls is free.
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="company-url"
              value={url}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="e.g. https://your-startup.example"
              inputMode="url"
              autoComplete="url"
              className="h-14 w-full min-w-0 rounded-lg sm:flex-1 border-[1.5px] border-[#a3a3a3] bg-white px-4 text-[19px] text-ink outline-none placeholder:text-ink-3 focus:border-cobalt"
            />
            <button
              disabled={scanning || !url.trim()}
              className="h-14 rounded-lg bg-ink px-7 text-lg font-semibold text-white hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {scanning ? "Checking…" : "Check grants"}
            </button>
          </div>
        </form>

        <Progress steps={SCAN_STEPS} active={scanning} />
        {error && (
          <p role="alert" className="rounded-xl border border-fail/30 bg-fail-soft px-5 py-4 text-base text-ink">
            <b className="text-fail">The scan failed.</b> {error}
          </p>
        )}

        {scan && (
          <>
            <section className="flex flex-wrap items-start gap-8">
              <div className="min-w-0 flex-[999_1_480px]">
                <div className="label-caps">Company, read from its website</div>
                <h2 className="mt-1.5 mb-3 font-display text-[44px] leading-none font-extrabold tracking-[-0.025em]">{scan.company.name}</h2>
                <p className="max-w-[68ch] text-[17px] leading-relaxed text-ink-2">{scan.company.summary}</p>
              </div>
              <dl className="grid flex-[1_1_260px] grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl border border-line px-5 py-4 text-base">
                {(
                  [
                    ["Country", scan.company.country],
                    ["Sector", scan.company.sector],
                    ["Stage", scan.company.stage],
                    ["Team", scan.company.teamSize != null ? `${scan.company.teamSize} people` : null],
                    ["TRL", scan.company.trl != null ? String(scan.company.trl) : null],
                  ] as const
                )
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-ink-3">{k}</dt>
                      <dd className="font-semibold">{v}</dd>
                    </div>
                  ))}
              </dl>
            </section>

            <section>
              <div className="flex flex-wrap items-baseline gap-x-7 gap-y-1 border-b-[3px] border-ink pb-4">
                <h3 className="font-display text-[34px] font-bold tracking-tight">
                  <span className="text-cobalt">{scan.calls.length}</span> {scan.calls.length === 1 ? "call fits" : "calls fit"}
                </h3>
                {scan.checked != null && (
                  <span className="text-lg text-ink-2">
                    <b className="font-mono text-ink">{scan.checked}</b> calls checked, <b className="font-mono text-ink">{scan.excluded ?? 0}</b> excluded
                    by their rules
                  </span>
                )}
              </div>
              {scan.calls.length === 0 && (
                <p className="mt-6 rounded-xl border border-dashed border-line-strong p-8 text-center text-[17px] text-ink-3">
                  No open or upcoming call fits this company right now.
                </p>
              )}
              {scan.calls.map((c) => (
                <CallRow key={c.id} call={c} href={callHref(c.id, scan.company.url)} />
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

/** One call in the free list: what it is and why it fits on the left, deadline and amount on the right. */
function CallRow({ call, href }: { call: CallSummary; href: string }) {
  const d = call.deadline ? daysUntil(call.deadline) : null;
  const notOpen = !call.deadline && call.recurring?.nextExpected;
  return (
    <Link href={href} className="group grid gap-x-8 gap-y-3 border-b border-line px-1 py-6 text-ink hover:bg-wash sm:grid-cols-[minmax(0,1fr)_220px]">
      <div className="min-w-0">
        <div className="font-display text-2xl leading-tight font-bold tracking-tight group-hover:underline">{call.title}</div>
        <div className="mt-1 text-base text-ink-3">{call.funder}</div>
        <div className="mt-2.5 flex flex-wrap gap-2 empty:hidden">
          <CallBadges call={call} />
        </div>
        <p className="mt-2.5 max-w-[64ch] text-[17px] text-ink-2">
          <span className="label-caps mr-2">Why it fits</span>
          {call.fitReason}
        </p>
      </div>
      <div className="flex flex-col gap-1 sm:items-end sm:text-right">
        <div className="text-[15px] text-ink-3">Deadline</div>
        <div className={`text-xl font-semibold ${call.deadline ? "font-mono" : ""}`}>{call.deadline ? fmtDate(call.deadline) : notOpen ? "Not open yet" : "None listed"}</div>
        {(d != null && d >= 0) || call.amountEur != null ? (
          <div className="text-[15px] text-ink-3">
            {d != null && d >= 0 && `${d} days`}
            {d != null && d >= 0 && call.amountEur != null && " · "}
            {call.amountEur != null && `up to ${eur(call.amountEur)}`}
          </div>
        ) : null}
        <span className="mt-2 inline-flex items-center gap-1.5 font-semibold text-cobalt">
          See the verdict <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
