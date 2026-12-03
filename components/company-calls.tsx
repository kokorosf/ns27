"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CallBadges } from "@/components/call-meta";
import { CountUp } from "@/components/motion/count-up";
import { splitAsOf } from "@/lib/as-of";
import type { CallSummary, ScanResponse } from "@/lib/types";
import { daysUntil, eur, fmtDate } from "@/lib/ui/format";
import { callHref } from "@/lib/ui/session";

// The company page's parts: the profile read from the website and the free list of calls that fit.

export const SCAN_STEPS = [
  "Reading the website with Keenable…",
  "Working out what the company does…",
  "Searching the grant registries with Keenable…",
  "Checking each call's formal rules…",
  "Picking the calls that fit…",
];

/** Shown on every page of a Time Machine run: what the date means and that nothing after it was read. */
export function TimeMachineBanner({ asOf, note }: { asOf: string; note?: string | null }) {
  return (
    <p className="animate-rise rounded-xl border-[1.5px] border-brand bg-wash px-5 py-4 text-[17px] text-ink-2">
      <b className="text-ink">Time Machine · as of {fmtDate(asOf)}.</b> Everything here was read from Keenable&apos;s copies of the web
      captured before this day: the company&apos;s website, the grant registries and the funders&apos; pages. Nothing published later
      was used.
      {note && <span className="mt-1.5 block text-ink">{note}</span>}
    </p>
  );
}

export function fmtWhen(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return d.toDateString() === new Date().toDateString() ? `today at ${time}` : `${fmtDate(iso.slice(0, 10))} at ${time}`;
}

export function CompanyProfileSection({ scan }: { scan: ScanResponse }) {
  return (
    <section className="animate-rise flex flex-wrap items-start gap-8">
      <div className="min-w-0 flex-[999_1_480px]">
        <div className="label-caps">Company, read from its website</div>
        <h1 className="mt-1.5 mb-3 font-display text-[44px] leading-none font-extrabold tracking-[-0.025em]">{scan.company.name}</h1>
        <p className="max-w-[68ch] text-[17px] leading-relaxed text-ink-2">{scan.company.summary}</p>
        <a href={splitAsOf(scan.company.url).url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[15px] text-ink-3 hover:underline">
          {splitAsOf(scan.company.url).url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
        </a>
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
  );
}

export function CallsSection({ scan, onRecheck, busy }: { scan: ScanResponse; onRecheck: () => void; busy: boolean }) {
  const ch = scan.sinceLastCheck;
  return (
    <section className="animate-rise stagger" style={{ "--d": "120ms" } as React.CSSProperties}>
      <div className="flex flex-wrap items-baseline gap-x-7 gap-y-1 border-b-[3px] border-ink pb-4">
        <h2 className="font-display text-[34px] font-bold tracking-tight">
          <span className="text-brand">{scan.calls.length}</span> {scan.calls.length === 1 ? "call fits" : "calls fit"}
        </h2>
        {scan.checked != null && (
          <span className="text-lg text-ink-2">
            <CountUp value={scan.checked} className="font-mono font-bold text-ink" /> calls checked,{" "}
            <CountUp value={scan.excluded ?? 0} className="font-mono font-bold text-ink" /> excluded by their rules · read with Keenable
          </span>
        )}
        {scan.scannedAt && (
          <span className="text-[15px] text-ink-3">
            Checked {fmtWhen(scan.scannedAt)} ·{" "}
            <button type="button" disabled={busy} onClick={onRecheck} className="font-semibold text-brand hover:underline disabled:opacity-50">
              Check again
            </button>
          </span>
        )}
      </div>
      {ch && (
        <p className="mt-4 rounded-lg border border-line bg-wash px-4 py-3 text-base text-ink-2">
          <b className="text-ink">Since the check on {fmtWhen(ch.since)}:</b>{" "}
          {ch.added.length === 0 && ch.removed.length === 0
            ? "no change."
            : [ch.added.length ? `new: ${ch.added.join("; ")}` : "", ch.removed.length ? `gone: ${ch.removed.join("; ")}` : ""]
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
export function ScanSkeleton() {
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

/** POST /api/scan for a website; throws the server's own message on failure. */
export async function scanWebsite(typedUrl: string, asOf?: string | null): Promise<ScanResponse> {
  const target = /^https?:\/\//i.test(typedUrl.trim()) ? typedUrl.trim() : `https://${typedUrl.trim()}`;
  const res = await fetch("/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(asOf ? { url: target, asOf } : { url: target }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "The scan failed. Try again.");
  return data as ScanResponse;
}
