"use client";

import { useMemo, useState } from "react";
import { applyAnswers, type TextJudgements } from "@/lib/data/answers";
import type { CallSummary, ClientAnswers, CompanyFacts, JudgeAnswerResponse, Verdict } from "@/lib/types";
import type { TextCheck } from "./client-question";
import { daysUntil, eur, fmtDate } from "@/lib/ui/format";
import { EffortBox } from "./effort-box";
import { Lookalikes } from "./lookalikes";
import { OddsFunnel } from "./odds-funnel";
import { Block, Derived, Src } from "./parts";
import { RulesList } from "./rules-list";
import { ChangesBlock, WinnersTable } from "./winners-table";

const BADGE = {
  apply: { label: "Apply", cls: "bg-emerald-100 text-emerald-900 border-emerald-300" },
  apply_with_fixes: { label: "Apply, with fixes", cls: "bg-amber-100 text-amber-900 border-amber-300" },
  dont_apply: { label: "Don't apply yet", cls: "bg-red-100 text-red-900 border-red-300" },
} as const;

function days(d: string) {
  const n = daysUntil(d);
  if (n == null) return "";
  return n < 0 ? ` (passed)` : ` (${n} days)`;
}

/**
 * The unlocked card, top to bottom: verdict + € per hour, deadlines, rules (with questions for the client), changes since
 * last round, odds, winners like you, the winners table, effort. The client's answers re-mark rules and the verdict here in
 * the browser: free, no credit. Only a written answer goes to the server, where Claude Opus judges it (still no credit).
 */
export function VerdictCard({ call, v }: { call: CallSummary | null; v: Verdict }) {
  const [answers, setAnswers] = useState<ClientAnswers>({});
  const [checks, setChecks] = useState<Record<string, TextCheck>>({});
  const judged = useMemo(() => {
    const j: TextJudgements = {};
    for (const [id, c] of Object.entries(checks)) if (c.judged) j[id] = c.judged;
    return j;
  }, [checks]);
  const live = useMemo(() => applyAnswers(v, answers, judged), [v, answers, judged]);

  async function checkAnswer(askId: string) {
    const answer = typeof answers[askId] === "string" ? (answers[askId] as string).trim() : "";
    if (!answer || checks[askId]?.state === "busy") return;
    const set = (c: TextCheck) => setChecks((all) => ({ ...all, [askId]: c }));
    set({ ...checks[askId], state: "busy" });
    try {
      const res = await fetch(`/api/calls/${encodeURIComponent(v.callId)}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyUrl: v.companyUrl, askId, answer }),
      });
      const body = (await res.json()) as JudgeAnswerResponse;
      if ("judgement" in body) set({ judged: { ...body.judgement, answer } });
      else set({ judged: checks[askId]?.judged, state: { error: body.error } });
    } catch {
      set({ judged: checks[askId]?.judged, state: { error: "Couldn't reach the server. The answer is kept as a note." } });
    }
  }
  const badge = BADGE[live.recommendation];
  const answeredCount = live.rules.filter((r) => r.answered).length;
  const stated = call?.deadline ?? null;
  return (
    <article className="space-y-6 rounded-xl border border-zinc-900 bg-white p-5">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`rounded-full border px-3 py-1 text-sm font-semibold ${badge.cls}`}>{live.summary.label}</span>
          {v.eurPerHour != null && (
            <span className="text-sm text-zinc-600">
              ≈ <span className="font-semibold text-zinc-900">{eur(v.eurPerHour)}</span> per hour of writing <Derived />
            </span>
          )}
          <span className="ml-auto rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600">1 credit ✓</span>
        </div>
        {live.changed && (
          <p className="mt-2 text-sm text-sky-900">
            Updated from the client&apos;s answers ({answeredCount} answered). Before the answers: <span className="font-semibold">{BADGE[v.recommendation].label}</span>.{" "}
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setChecks({});
              }}
              className="underline"
            >
              Clear answers
            </button>
          </p>
        )}
        <p className={`mt-3 text-lg font-medium ${live.changed ? "text-zinc-500" : ""}`}>
          {v.headline}
          {live.changed && <span className="ml-1 text-sm font-normal">(written before the answers)</span>}
        </p>

        {(stated || v.effectiveDeadline) && (
          <div className="mt-3 space-y-1 rounded-lg bg-zinc-50 p-3 text-sm">
            {stated && (
              <div>
                Stated deadline <span className="font-medium">{fmtDate(stated)}</span>
                <span className="text-zinc-500">{days(stated)}</span>
              </div>
            )}
            {v.effectiveDeadline && (
              <div className="text-amber-900">
                <span className="font-semibold">Effective deadline {fmtDate(v.effectiveDeadline.date)}</span>
                <span>{days(v.effectiveDeadline.date)}</span> <Derived />. {v.effectiveDeadline.why} <Src href={v.effectiveDeadline.source.url} />
              </div>
            )}
          </div>
        )}
      </div>

      {v.companyFacts && <FactsBlock f={v.companyFacts} />}
      <RulesList
        rules={live.rules}
        answers={answers}
        onAnswer={(id, val) => setAnswers((a) => ({ ...a, [id]: val }))}
        checks={checks}
        onCheck={checkAnswer}
      />
      {v.changes && <ChangesBlock changes={v.changes} />}
      {v.odds ? (
        <OddsFunnel odds={v.odds} callId={v.callId} />
      ) : (
        <Block title="Odds last round">
          <p className="text-sm text-zinc-600">Not published: we found no applicant or award counts for a past round.</p>
        </Block>
      )}
      <Lookalikes lookalikes={v.lookalikes} winners={v.winners} />
      {v.winnersTable && v.winnersTable.length > 0 && <WinnersTable rows={v.winnersTable} />}
      <EffortBox effort={v.effort} eurPerHour={v.eurPerHour} />

      <p className="border-t border-zinc-100 pt-3 text-xs text-zinc-500">
        Built {fmtDate(v.createdAt)} from the funder&apos;s own pages. Every quote was checked against the page it links to. Guidance, not legal
        advice: the official call documents prevail.
      </p>
    </article>
  );
}

function FactsBlock({ f }: { f: CompanyFacts }) {
  return (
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
              · <Src href={f.financialsSource.url} />
            </>
          )}
        </p>
      )}
    </Block>
  );
}
