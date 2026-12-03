"use client";

import Link from "next/link";
import { useState } from "react";
import { CallMeta } from "@/components/call-meta";
import { Progress } from "@/components/progress";
import { SiteHeader } from "@/components/site-header";
import type { ScanResponse } from "@/lib/types";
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
    <div className="min-h-full bg-zinc-50 text-zinc-900">
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <form onSubmit={runScan} className="rounded-xl border border-zinc-200 bg-white p-4">
          <label htmlFor="company-url" className="mb-2 block text-sm font-medium">
            Paste a company&apos;s website. The list of calls is free.
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="company-url"
              value={url}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="e.g. https://your-startup.example"
              className="min-w-0 flex-1 rounded-lg border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-900"
            />
            <button
              disabled={scanning || !url.trim()}
              className="rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white disabled:opacity-50"
            >
              {scanning ? "Checking…" : "Check grants"}
            </button>
          </div>
        </form>

        <Progress steps={SCAN_STEPS} active={scanning} />
        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}

        {scan && (
          <>
            <section className="rounded-xl border border-zinc-200 bg-white p-4">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <h2 className="text-xl font-semibold">{scan.company.name}</h2>
                <span className="text-sm text-zinc-500">
                  {[
                    scan.company.country,
                    scan.company.sector,
                    scan.company.stage,
                    scan.company.teamSize != null && `${scan.company.teamSize} people`,
                    scan.company.trl != null && `TRL ${scan.company.trl}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </div>
              <p className="mt-2 text-sm text-zinc-600">{scan.company.summary}</p>
            </section>

            <section className="space-y-3">
              <h3 className="text-base font-semibold">
                {scan.checked != null ? (
                  <>
                    {scan.checked} calls checked, {scan.excluded ?? 0} excluded by their rules.{" "}
                    <span className="font-normal text-zinc-600">{scan.calls.length} fit:</span>
                  </>
                ) : (
                  <>{scan.calls.length} calls that fit</>
                )}
              </h3>
              {scan.calls.length === 0 && (
                <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500">
                  No open or upcoming call fits this company right now.
                </p>
              )}
              {scan.calls.map((c) => (
                <Link
                  key={c.id}
                  href={callHref(c.id, scan.company.url)}
                  className="block rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-900"
                >
                  <div className="font-medium">{c.title}</div>
                  <CallMeta call={c} />
                  <p className="mt-2 text-sm text-zinc-700">{c.fitReason}</p>
                  <div className="mt-3 text-sm font-medium text-zinc-900">See the verdict →</div>
                </Link>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
