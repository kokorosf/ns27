"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { CallBadges } from "@/components/call-meta";
import { CountUp } from "@/components/motion/count-up";
import { Progress } from "@/components/progress";
import { SiteHeader } from "@/components/site-header";
import type { CallSummary, ScanHistoryRow, ScanResponse } from "@/lib/types";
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
  const [historyKey, setHistoryKey] = useState(0);
  const url = typed ?? stored?.company.url ?? "";
  const scan = scanning || error ? null : stored;

  async function runScan(e: React.FormEvent) {
    e.preventDefault();
    await scanWebsite(url);
  }

  async function scanWebsite(typedUrl: string) {
    setError(null);
    setScanning(true);
    try {
      const target = /^https?:\/\//i.test(typedUrl.trim()) ? typedUrl.trim() : `https://${typedUrl.trim()}`;
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "The scan failed. Try again.");
      saveScan(data as ScanResponse);
      setTyped(null);
      setHistoryKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The scan failed. Try again.");
    } finally {
      setScanning(false);
    }
  }

  /** A website checked before: show its stored list; re-check it first when the list is more than a day old. */
  async function openPrevious(companyUrl: string) {
    setError(null);
    const res = await fetch(`/api/scans?url=${encodeURIComponent(companyUrl)}`);
    const data = (await res.json().catch(() => null)) as ScanResponse | null;
    if (!res.ok || !data || data.stale) return scanWebsite(companyUrl);
    saveScan(data);
    setTyped(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="relative min-h-full bg-ground text-ink">
      <SiteHeader />
      <div aria-hidden className="grid-backdrop pointer-events-none absolute inset-x-0 top-[78px] h-[440px]" />
      <main className="relative mx-auto flex max-w-[1120px] flex-col gap-8 px-5 pt-9 pb-20 sm:px-8">
        <form onSubmit={runScan} className="animate-rise rounded-xl border border-line bg-white px-5 py-6 shadow-[0_24px_48px_-32px_rgb(0_0_0/0.35)] sm:px-7">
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
              className="h-14 w-full min-w-0 rounded-lg sm:flex-1 border-[1.5px] border-[#7d9494] bg-white px-4 text-[19px] text-ink outline-none placeholder:text-ink-3 focus:border-brand"
            />
            <button
              disabled={scanning || !url.trim()}
              className="h-14 rounded-lg bg-brand px-7 text-lg font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {scanning ? "Checking…" : "Check grants"}
            </button>
          </div>
        </form>

        <Progress steps={SCAN_STEPS} active={scanning} />
        {scanning && <ScanSkeleton />}
        {error && (
          <p role="alert" className="rounded-xl border border-fail/30 bg-fail-soft px-5 py-4 text-base text-ink">
            <b className="text-fail">The scan failed.</b> {error}
          </p>
        )}

        {scan && (
          <>
            <section className="animate-rise flex flex-wrap items-start gap-8">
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

            <section className="animate-rise stagger" style={{ "--d": "120ms" } as React.CSSProperties}>
              <div className="flex flex-wrap items-baseline gap-x-7 gap-y-1 border-b-[3px] border-ink pb-4">
                <h3 className="font-display text-[34px] font-bold tracking-tight">
                  <span className="text-brand">{scan.calls.length}</span> {scan.calls.length === 1 ? "call fits" : "calls fit"}
                </h3>
                {scan.checked != null && (
                  <span className="text-lg text-ink-2">
                    <CountUp value={scan.checked} className="font-mono font-bold text-ink" /> calls checked,{" "}
                    <CountUp value={scan.excluded ?? 0} className="font-mono font-bold text-ink" /> excluded
                    by their rules
                  </span>
                )}
                {scan.scannedAt && (
                  <span className="text-[15px] text-ink-3">
                    Checked {fmtWhen(scan.scannedAt)} ·{" "}
                    <button type="button" onClick={() => scanWebsite(scan.company.url)} className="font-semibold text-brand hover:underline">
                      Check again
                    </button>
                  </span>
                )}
              </div>
              {scan.sinceLastCheck && (
                <p className="mt-4 rounded-lg border border-line bg-wash px-4 py-3 text-base text-ink-2">
                  <b className="text-ink">Since the check on {fmtWhen(scan.sinceLastCheck.since)}:</b>{" "}
                  {scan.sinceLastCheck.added.length === 0 && scan.sinceLastCheck.removed.length === 0
                    ? "no change."
                    : [
                        scan.sinceLastCheck.added.length ? `new: ${scan.sinceLastCheck.added.join("; ")}` : "",
                        scan.sinceLastCheck.removed.length ? `gone: ${scan.sinceLastCheck.removed.join("; ")}` : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                </p>
              )}
              {scan.calls.length === 0 && (
                <p className="mt-6 rounded-xl border border-dashed border-line-strong p-8 text-center text-[17px] text-ink-3">
                  No open or upcoming call fits this company right now.
                </p>
              )}
              {scan.calls.map((c, i) => (
                <CallRow key={c.id} call={c} href={callHref(c.id, scan.company.url)} i={i} />
              ))}
            </section>
          </>
        )}

        <ScanHistory refreshKey={historyKey} current={scan?.company.url ?? null} onOpen={openPrevious} disabled={scanning} />
      </main>
    </div>
  );
}

function fmtWhen(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return d.toDateString() === new Date().toDateString() ? `today at ${time}` : `${fmtDate(iso.slice(0, 10))} at ${time}`;
}

/** Websites this workspace checked before. Opening one shows its stored list (re-checked when older than a day). */
function ScanHistory({
  refreshKey,
  current,
  onOpen,
  disabled,
}: {
  refreshKey: number;
  current: string | null;
  onOpen: (url: string) => void;
  disabled: boolean;
}) {
  const [rows, setRows] = useState<ScanHistoryRow[] | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/scans")
      .then((r) => (r.ok ? r.json() : { scans: [] }))
      .then((d: { scans: ScanHistoryRow[] }) => live && setRows(d.scans))
      .catch(() => live && setRows([]));
    return () => {
      live = false;
    };
  }, [refreshKey]);
  if (!rows || rows.length === 0) return null;
  return (
    <section className="mt-4">
      <h3 className="label-caps mb-2">Checked before in this workspace</h3>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-left text-base">
          <thead className="text-[14px] text-ink-3">
            <tr className="border-b border-line">
              <th className="px-4 py-2.5 font-medium">Company</th>
              <th className="px-4 py-2.5 font-medium">Country</th>
              <th className="px-4 py-2.5 font-medium">Calls</th>
              <th className="px-4 py-2.5 font-medium">Last checked</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.url} className={`border-b border-line last:border-0 ${r.url === current ? "bg-wash" : ""}`}>
                <td className="px-4 py-2.5">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onOpen(r.url)}
                    className="text-left font-semibold text-brand hover:underline disabled:opacity-50"
                  >
                    {r.name}
                  </button>
                  <div className="text-[14px] text-ink-3">{r.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</div>
                </td>
                <td className="px-4 py-2.5 text-ink-2">{r.country ?? "–"}</td>
                <td className="px-4 py-2.5 font-mono">{r.calls}</td>
                <td className="px-4 py-2.5 text-ink-2">
                  {fmtWhen(r.scannedAt)}
                  {r.stale && <span className="ml-2 text-[14px] text-ink-3">(re-checks when opened)</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** One call in the free list: what it is and why it fits on the left, deadline and amount on the right. */
function CallRow({ call, href, i }: { call: CallSummary; href: string; i: number }) {
  const d = call.deadline ? daysUntil(call.deadline) : null;
  const notOpen = !call.deadline && call.recurring?.nextExpected;
  return (
    <Link
      href={href}
      style={{ "--i": i, "--d": "260ms" } as React.CSSProperties}
      className="group animate-rise stagger grid gap-x-8 gap-y-3 border-b border-line px-1 py-6 text-ink transition-colors duration-200 hover:bg-wash sm:grid-cols-[minmax(0,1fr)_220px]"
    >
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
        <span className="mt-2 inline-flex items-center gap-1.5 font-semibold text-brand">
          See the verdict <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

/** Placeholder rows while a scan runs, the shape of the list that is coming. */
function ScanSkeleton() {
  return (
    <div aria-hidden className="flex flex-col">
      {[0, 1, 2].map((i) => (
        <div key={i} className="grid gap-x-8 gap-y-3 border-b border-line py-6 sm:grid-cols-[minmax(0,1fr)_220px]">
          <div className="flex flex-col gap-3">
            <div className="skeleton h-7 w-3/4" />
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-4 w-5/6" />
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <div className="skeleton h-4 w-20" />
            <div className="skeleton h-6 w-32" />
          </div>
        </div>
      ))}
    </div>
  );
}
