"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { fmtWhen, SCAN_STEPS, ScanSkeleton, scanWebsite } from "@/components/company-calls";
import { Progress } from "@/components/progress";
import { SiteHeader } from "@/components/site-header";
import { splitAsOf } from "@/lib/as-of";
import { projectHref } from "@/lib/project-id";
import { fmtDate } from "@/lib/ui/format";
import type { ScanHistoryRow } from "@/lib/types";
import { saveScan } from "@/lib/ui/session";

// Home: the companies this workspace added. Paste a website to add one (free scan); each opens on /companies/<id>.

export default function Home() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [asOf, setAsOf] = useState(""); // Time Machine: empty = today
  const [maxAsOf] = useState(() => new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)); // yesterday
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<ScanHistoryRow[] | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/projects", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { projects: [] }))
      .then((d: { projects: ScanHistoryRow[] }) => live && setProjects(d.projects))
      .catch(() => live && setProjects([]));
    return () => {
      live = false;
    };
  }, []);

  async function addCompany(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setScanning(true);
    try {
      const scan = await scanWebsite(url, asOf || null);
      saveScan(scan);
      router.push(projectHref(scan.company.url));
    } catch (err) {
      setError(err instanceof Error ? err.message : "The scan failed. Try again.");
      setScanning(false);
    }
  }

  return (
    <div className="relative min-h-full bg-ground text-ink">
      <SiteHeader />
      <div aria-hidden className="grid-backdrop pointer-events-none absolute inset-x-0 top-[78px] h-[440px]" />
      <main className="relative mx-auto flex max-w-[1120px] flex-col gap-8 px-5 pt-9 pb-20 sm:px-8">
        <form onSubmit={addCompany} className="animate-rise rounded-xl border border-line bg-white px-5 py-6 shadow-[0_24px_48px_-32px_rgb(0_0_0/0.35)] sm:px-7">
          <label htmlFor="company-url" className="mb-3.5 block font-display text-2xl font-semibold tracking-tight">
            Add a company: paste its website. The list of calls is free.
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="company-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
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
          <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-base text-ink-2">
            <label htmlFor="as-of" className="font-semibold text-ink">
              Time Machine
            </label>
            <input
              id="as-of"
              type="date"
              value={asOf}
              max={maxAsOf}
              onChange={(e) => setAsOf(e.target.value)}
              className="h-10 rounded-lg border-[1.5px] border-[#7d9494] bg-white px-3 font-mono text-[16px] text-ink outline-none focus:border-brand"
            />
            {asOf ? (
              <>
                <span>Reads only the web as Keenable captured it before this day.</span>
                <button type="button" onClick={() => setAsOf("")} className="font-semibold text-brand hover:underline">
                  Back to today
                </button>
              </>
            ) : (
              <span className="text-ink-3">Optional: pick a past date to see what Grant Verdict would have said then.</span>
            )}
          </div>
        </form>

        <Progress steps={SCAN_STEPS} active={scanning} />
        {scanning && <ScanSkeleton />}
        {error && (
          <p role="alert" className="rounded-xl border border-fail/30 bg-fail-soft px-5 py-4 text-base text-ink">
            <b className="text-fail">The scan failed.</b> {error}
          </p>
        )}

        {!scanning && (
          <section className="animate-rise">
            <h1 className="mb-3 font-display text-[28px] font-bold tracking-tight">Your companies</h1>
            {projects && projects.length === 0 && (
              <p className="rounded-xl border border-dashed border-line-strong p-8 text-center text-[17px] text-ink-3">
                No companies yet. Paste a website above to add the first one.
              </p>
            )}
            {projects && projects.length > 0 && (
              <div className="flex flex-col border-t border-line">
                {projects.map((p, i) => (
                  <Link
                    key={p.id}
                    href={projectHref(p.url)}
                    style={{ "--i": i, "--d": "80ms" } as React.CSSProperties}
                    className="group animate-rise stagger grid gap-x-8 gap-y-1 border-b border-line px-1 py-5 text-ink transition-colors hover:bg-wash sm:grid-cols-[minmax(0,1fr)_200px]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-3">
                        <span className="font-display text-2xl leading-tight font-bold tracking-tight group-hover:underline">{p.name}</span>
                        {p.asOf && (
                          <span className="rounded-full border border-brand px-2.5 py-0.5 text-[14px] font-semibold text-brand">
                            Time Machine · as of {fmtDate(p.asOf)}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-base text-ink-3">
                        {[splitAsOf(p.url).url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""), p.country, p.sector].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                    <div className="flex flex-col gap-0.5 sm:items-end sm:text-right">
                      <div className="text-xl font-semibold">
                        <span className="text-brand">{p.calls}</span> {p.calls === 1 ? "call fits" : "calls fit"}
                      </div>
                      <div className="text-[15px] text-ink-3">
                        Checked {fmtWhen(p.scannedAt)}
                        {p.stale ? " · re-checks when opened" : ""}
                      </div>
                      <span className="mt-1 inline-flex items-center gap-1.5 font-semibold text-brand">
                        Open <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
