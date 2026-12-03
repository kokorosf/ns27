"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { CallsSection, CompanyProfileSection, SCAN_STEPS, ScanSkeleton, scanWebsite, TimeMachineBanner } from "@/components/company-calls";
import { Progress } from "@/components/progress";
import type { ScanResponse } from "@/lib/types";
import { saveScan } from "@/lib/ui/session";

type State =
  | { kind: "loading" }
  | { kind: "missing"; message: string }
  | { kind: "ready"; scan: ScanResponse }
  | { kind: "checking"; scan: ScanResponse | null }
  | { kind: "error"; scan: ScanResponse | null; message: string };

export function CompanyView({ id }: { id: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });

  const recheck = useCallback(async (scan: ScanResponse) => {
    setState({ kind: "checking", scan });
    try {
      const fresh = await scanWebsite(scan.company.url);
      saveScan(fresh); // the call pages read the title, funder and deadline from here
      setState({ kind: "ready", scan: fresh });
    } catch (err) {
      setState({ kind: "error", scan, message: err instanceof Error ? err.message : "The check failed. Try again." });
    }
  }, []);

  useEffect(() => {
    let live = true;
    fetch(`/api/projects/${encodeURIComponent(id)}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!live) return;
        if (!res.ok) return setState({ kind: "missing", message: data.error ?? "This company isn't in your list yet." });
        const scan = data as ScanResponse;
        saveScan(scan);
        // More than a day old: check again for new calls and closed ones.
        if (scan.stale) void recheck(scan);
        else setState({ kind: "ready", scan });
      })
      .catch(() => live && setState({ kind: "missing", message: "Couldn't load this company. Try again." }));
    return () => {
      live = false;
    };
  }, [id, recheck]);

  const scan = state.kind === "loading" || state.kind === "missing" ? null : state.scan;
  const checking = state.kind === "checking";

  return (
    <>
      <Link href="/" className="inline-flex min-h-11 w-fit items-center gap-1.5 text-base text-ink-2 hover:text-ink">
        <ArrowLeft aria-hidden className="size-4" />
        All companies
      </Link>
      {state.kind === "loading" && <ScanSkeleton />}
      {state.kind === "missing" && (
        <p className="rounded-xl border border-dashed border-line-strong p-8 text-center text-[17px] text-ink-3">{state.message}</p>
      )}
      {scan?.asOf && <TimeMachineBanner asOf={scan.asOf} note={scan.asOfNote} />}
      {scan && <CompanyProfileSection scan={scan} />}
      {checking && (
        <>
          <Progress steps={SCAN_STEPS} active />
          <ScanSkeleton />
        </>
      )}
      {state.kind === "error" && (
        <p role="alert" className="rounded-xl border border-fail/30 bg-fail-soft px-5 py-4 text-base text-ink">
          <b className="text-fail">The check failed.</b> {state.message}
        </p>
      )}
      {scan && !checking && <CallsSection scan={scan} busy={checking} onRecheck={() => recheck(scan)} />}
    </>
  );
}
