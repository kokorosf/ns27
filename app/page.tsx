"use client";

import { useEffect, useState } from "react";
import type { CallSummary, ScanResponse, Verdict, VerdictResponse } from "@/lib/types";

// Working page for the demo flow: paste a website -> free list of calls -> open one -> verdict card.
// Plain on purpose; Track C can restyle or replace it.

const SCAN_STEPS = ["Reading the website…", "Checking the company register…", "Searching funders' own pages…", "Picking the calls that fit…"];
const VERDICT_STEPS = [
  "Reading the call's rules…",
  "Reading last round's results…",
  "Comparing with past winners…",
  "Checking every quote against its page…",
];

export default function Home() {
  const [url, setUrl] = useState("");
  const [scan, setScan] = useState<ScanResponse | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openCall, setOpenCall] = useState<CallSummary | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [verdictMsg, setVerdictMsg] = useState<string | null>(null);
  const [loadingVerdict, setLoadingVerdict] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const step = useTicker(scanning || loadingVerdict);

  useEffect(() => {
    fetch("/api/credits")
      .then((r) => r.json())
      .then((d) => setBalance(d.balance))
      .catch(() => {});
  }, []);

  async function runScan(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setScan(null);
    setOpenCall(null);
    setVerdict(null);
    setScanning(true);
    try {
      const target = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
      const res = await fetch("/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: target }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Scan failed");
      setScan(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setScanning(false);
    }
  }

  async function unlock(call: CallSummary) {
    if (!scan) return;
    setOpenCall(call);
    setVerdict(null);
    setVerdictMsg(null);
    setLoadingVerdict(true);
    try {
      const res = await fetch(`/api/calls/${call.id}/verdict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyUrl: scan.company.url }),
      });
      const data = (await res.json()) as VerdictResponse;
      setBalance(data.balance);
      if (data.status === "unlocked") setVerdict(data.verdict);
      else if (data.status === "insufficient_credits") setVerdictMsg("No credits left. Buy a pack to unlock this verdict.");
      else if (data.status === "refunded") setVerdictMsg(`We couldn't verify this verdict, so your credit was refunded. ${data.reason}`);
      else setVerdictMsg(`Something went wrong: ${data.reason}. Your credit was not used.`);
    } catch {
      setVerdictMsg("Something went wrong. Try again.");
    } finally {
      setLoadingVerdict(false);
    }
  }

  return (
    <div className="min-h-full bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold">Grant Verdict</h1>
            <p className="text-sm text-zinc-500">Should this company apply for this grant? Every claim sourced.</p>
          </div>
          <div className="rounded-full border border-zinc-200 px-3 py-1 text-sm">
            Credits: <span className="font-semibold">{balance ?? "…"}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <form onSubmit={runScan} className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-4 sm:flex-row">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Company website, e.g. carbonaide.com"
            className="min-w-0 flex-1 rounded-lg border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-900"
          />
          <button disabled={scanning || !url.trim()} className="rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white disabled:opacity-50">
            {scanning ? "Checking…" : "Find grants (free)"}
          </button>
        </form>

        {scanning && <Progress text={SCAN_STEPS[step % SCAN_STEPS.length]} />}
        {error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}

        {scan && (
          <section className="rounded-xl border border-zinc-200 bg-white p-4">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h2 className="text-xl font-semibold">{scan.company.name}</h2>
              <span className="text-sm text-zinc-500">
                {[scan.company.country, scan.company.sector, scan.company.stage].filter(Boolean).join(" · ")}
              </span>
            </div>
            <p className="mt-2 text-sm text-zinc-600">{scan.company.summary}</p>
          </section>
        )}

        {scan && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                {scan.calls.length} calls that fit
                {scan.checked != null && (
                  <span className="font-normal normal-case tracking-normal"> · {scan.checked} checked, {scan.excluded ?? 0} excluded</span>
                )}
              </h3>
              {scan.calls.map((c) => (
                <button
                  key={c.id}
                  onClick={() => unlock(c)}
                  disabled={loadingVerdict}
                  className={`block w-full rounded-xl border bg-white p-4 text-left transition hover:border-zinc-900 disabled:cursor-wait ${
                    openCall?.id === c.id ? "border-zinc-900" : "border-zinc-200"
                  }`}
                >
                  <div className="font-medium">{c.title}</div>
                  <div className="mt-1 text-sm text-zinc-500">
                    {c.funder}
                    {c.deadline && ` · deadline ${fmtDate(c.deadline)}`}
                    {c.amountEur != null && ` · up to ${eur(c.amountEur)}`}
                  </div>
                  <p className="mt-2 text-sm text-zinc-700">{c.fitReason}</p>
                  <div className="mt-3 text-sm font-medium text-zinc-900">Open verdict · 1 credit →</div>
                </button>
              ))}
            </section>

            <section>
              {!openCall && (
                <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500">
                  Open a call to see the verdict: rules quoted from the funder, last round&apos;s odds, past winners and the effort.
                </div>
              )}
              {loadingVerdict && <Progress text={VERDICT_STEPS[step % VERDICT_STEPS.length]} />}
              {verdictMsg && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{verdictMsg}</p>}
              {verdict && openCall && <VerdictCard call={openCall} v={verdict} />}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

function VerdictCard({ call, v }: { call: CallSummary; v: Verdict }) {
  const badge = {
    apply: ["Apply", "bg-emerald-100 text-emerald-900"],
    apply_with_fixes: ["Apply, with fixes", "bg-amber-100 text-amber-900"],
    dont_apply: ["Don't apply yet", "bg-red-100 text-red-900"],
  }[v.recommendation];
  const f = v.companyFacts;

  return (
    <article className="space-y-5 rounded-xl border border-zinc-900 bg-white p-5">
      <div>
        <div className="text-sm text-zinc-500">
          {call.title} · {call.funder}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${badge[1]}`}>{badge[0]}</span>
          {v.eurPerHour != null && (
            <span className="text-sm text-zinc-600">
              ≈ <span className="font-semibold text-zinc-900">{eur(v.eurPerHour)}</span> per hour of writing
            </span>
          )}
        </div>
        <p className="mt-2 text-lg font-medium">{v.headline}</p>
        {v.effectiveDeadline && (
          <p className="mt-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-900">
            Stated deadline {call.deadline ? fmtDate(call.deadline) : "?"} · <span className="font-semibold">effective {fmtDate(v.effectiveDeadline.date)}</span>{" "}
            (derived). {v.effectiveDeadline.why} <Src href={v.effectiveDeadline.source.url}>source</Src>
          </p>
        )}
      </div>

      {f && (
        <Block title="Company (official register)">
          <p className="text-sm">
            <Src href={f.source.url}>{f.name}</Src> · {f.businessId} · {f.legalForm ?? "?"} · registered {f.registered ? fmtDate(f.registered) : "?"} ·{" "}
            {f.city ?? "?"} · {f.active ? "active" : "NOT ACTIVE"}
            {f.flags.length > 0 && <span className="font-semibold text-red-700"> · {f.flags.join(", ")}</span>}
          </p>
          {(f.revenueEur != null || f.employees != null) && (
            <p className="mt-1 text-sm text-zinc-600">
              {f.financialYear && `${f.financialYear}: `}
              {f.revenueEur != null && `revenue ${eur(f.revenueEur)}`}
              {f.resultEur != null && ` · result ${eur(f.resultEur)}`}
              {f.employees != null && ` · ${f.employees} staff`}
              {f.financialsSource && (
                <>
                  {" "}
                  · <Src href={f.financialsSource.url}>source</Src>
                </>
              )}
            </p>
          )}
        </Block>
      )}

      <Block title={`Rules (${v.rules.length}), quoted from the funder`}>
        <ul className="space-y-3">
          {v.rules.map((r, i) => (
            <li key={i} className="flex gap-3">
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  r.status === "pass" ? "bg-emerald-100 text-emerald-800" : r.status === "fail" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"
                }`}
              >
                {r.status === "pass" ? "✓" : r.status === "fail" ? "✗" : "?"}
              </span>
              <div className="min-w-0 text-sm">
                <div className="font-medium">{r.text}</div>
                {r.source.quote && <blockquote className="mt-1 border-l-2 border-zinc-200 pl-2 italic text-zinc-600">“{r.source.quote}”</blockquote>}
                <div className="mt-1 text-zinc-600">
                  {r.why} <Src href={r.source.url}>source</Src>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Block>

      {v.odds && (
        <Block title={`Odds last round · ${v.odds.round}`}>
          <div className="space-y-1.5">
            {v.odds.stages.map((s, i) => (
              <div key={s.label} className="flex items-center gap-2 text-sm">
                <span className="w-24 shrink-0 text-zinc-600">{s.label}</span>
                <div className="h-5 flex-1 rounded bg-zinc-100">
                  <div className="h-5 rounded bg-zinc-800" style={{ width: `${Math.max(2, (s.count / v.odds!.stages[0].count) * 100)}%` }} />
                </div>
                <span className="w-12 shrink-0 text-right font-medium">{s.count}</span>
                <span className="w-12 shrink-0 text-right text-zinc-500">
                  {i > 0 ? `${Math.round((s.count / v.odds!.stages[i - 1].count) * 100)}%` : ""}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm text-zinc-600">
            {(v.odds.successRate * 100).toFixed(1)}% of applications were funded. Past-round base rate, not a prediction.{" "}
            <Src href={v.odds.source.url}>source</Src>
          </p>
        </Block>
      )}

      {v.lookalikes && (
        <Block title="Winners like you">
          <p className="text-sm">{v.lookalikes.summary}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {v.lookalikes.closest.map((w) => (
              <li key={w.company}>
                <span className="font-medium">{w.company}</span>
                {w.country && <span className="text-zinc-500"> · {w.country}</span>}
                {w.whySimilar && <span className="text-zinc-600"> · {w.whySimilar}</span>} <Src href={w.source.url}>source</Src>
              </li>
            ))}
          </ul>
        </Block>
      )}

      <Block title="Effort (estimate)">
        <p className="text-sm">
          About <span className="font-semibold">{v.effort.hours} hours</span>: {v.effort.drivers.join("; ")}.
        </p>
      </Block>
    </article>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">{title}</h4>
      {children}
    </div>
  );
}

function Src({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-blue-700 underline underline-offset-2">
      {children}
    </a>
  );
}

function Progress({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900" />
      {text}
    </div>
  );
}

function useTicker(active: boolean): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    const start = Date.now();
    const id = setInterval(() => setN(Math.floor((Date.now() - start) / 3500)), 300);
    return () => clearInterval(id);
  }, [active]);
  return n;
}

const eur = (n: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0, notation: Math.abs(n) >= 1e6 ? "compact" : "standard" }).format(n);

const fmtDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
