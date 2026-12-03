"use client";

import { Ban, CircleCheck, Wrench } from "lucide-react";
import { useMemo, useState } from "react";
import { applyAnswers } from "@/lib/data/answers";
import { MOCK_SOURCE_URL, type CallSummary, type ClientAnswers, type CompanyFacts, type Source, type Verdict } from "@/lib/types";
import { daysUntil, eur, fmtDate } from "@/lib/ui/format";
import { EffortBox } from "./effort-box";
import { Lookalikes } from "./lookalikes";
import { OddsFunnel } from "./odds-funnel";
import { Block, Derived, host, SourceIndex, Src } from "./parts";
import { RulesList } from "./rules-list";
import { ChangesBlock, WinnersTable } from "./winners-table";

// The verdict is read from the back of a room: a big label in a solid colour, always with an icon and a word.
const BADGE = {
  apply: { label: "Apply", bar: "bg-verdict-apply text-ink", Icon: CircleCheck },
  apply_with_fixes: { label: "Apply, with fixes", bar: "bg-verdict-fixes text-ink", Icon: Wrench },
  dont_apply: { label: "Don't apply yet", bar: "bg-verdict-dont text-white", Icon: Ban },
} as const;

function days(d: string) {
  const n = daysUntil(d);
  if (n == null) return "";
  return n < 0 ? "passed" : `${n} days`;
}

/** Every source on the card, numbered in reading order, so each claim cites [n] and the side panel lists them all. */
function sourcesOf(v: Verdict): Source[] {
  const seen = new Map<string, Source>();
  const add = (s: Source | null | undefined) => {
    if (!s?.url || s.url === MOCK_SOURCE_URL) return;
    const had = seen.get(s.url);
    if (!had) seen.set(s.url, s);
    else if (!had.title && s.title) seen.set(s.url, { ...had, title: s.title });
  };
  v.rules.forEach((r) => add(r.source));
  add(v.effectiveDeadline?.source);
  if (v.changes) add({ url: v.changes.previousUrl, title: "Previous edition of the call" });
  add(v.odds?.source);
  v.lookalikes?.closest.forEach((w) => add(w.source));
  v.winners.forEach((w) => add(w.source));
  add(v.companyFacts?.source);
  return [...seen.values()];
}

/**
 * The unlocked card: the verdict bar, then rules (with questions for the client), changes since last round, odds,
 * winners like you, the winners table and effort, with the key figures and every source in a side panel. The client's
 * answers re-mark rules and the verdict here in the browser: free, no credit, nothing sent to the server.
 */
export function VerdictCard({ call, v, aside }: { call: CallSummary | null; v: Verdict; aside?: React.ReactNode }) {
  const [answers, setAnswers] = useState<ClientAnswers>({});
  const live = useMemo(() => applyAnswers(v, answers), [v, answers]);
  const sources = useMemo(() => sourcesOf(v), [v]);
  const index = useMemo(() => new Map(sources.map((s, i) => [s.url, i + 1])), [sources]);
  const badge = BADGE[live.recommendation];
  const answeredCount = live.rules.filter((r) => r.answered).length;
  const stated = call?.deadline ?? null;
  const eff = v.effectiveDeadline ?? null;
  const superseded = Boolean(stated && eff && eff.date !== stated);

  return (
    <SourceIndex.Provider value={index}>
      <article>
        <section className="flex flex-wrap overflow-hidden rounded-xl bg-ink text-white">
          <div className={`flex min-w-[260px] flex-[1_1_260px] flex-col justify-center gap-1 px-7 py-6 sm:flex-none ${badge.bar}`}>
            <span className="text-[13px] font-semibold uppercase tracking-[0.06em] opacity-80">Verdict</span>
            <span className="flex items-center gap-3 font-display text-4xl font-extrabold leading-none tracking-tight sm:text-[40px]">
              <badge.Icon aria-hidden className="size-9 shrink-0" strokeWidth={2.6} />
              {badge.label}
            </span>
          </div>
          <div className="flex min-w-0 flex-[1_1_420px] flex-col justify-center gap-2 px-7 py-6">
            <p className={`font-display text-2xl font-semibold leading-snug sm:text-[25px] ${live.changed ? "text-neutral-400" : ""}`}>
              {v.headline}
              {live.changed && <span className="ml-1 text-base font-normal">(written before the answers)</span>}
            </p>
            {live.changed && (
              <p className="text-base text-white">
                Updated from the client&apos;s answers ({answeredCount} answered). Before the answers:{" "}
                <span className="font-semibold">{BADGE[v.recommendation].label}</span>.{" "}
                <button type="button" onClick={() => setAnswers({})} className="min-h-11 font-semibold underline">
                  Clear answers
                </button>
              </p>
            )}
            <span className="text-sm text-neutral-400">
              1 credit paid · built {fmtDate(v.createdAt)} from the funder&apos;s own pages · every quote checked against its page
            </span>
          </div>
        </section>

        <div className="mt-8 flex flex-wrap items-start gap-x-12 gap-y-10">
          <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-11">
            {v.companyFacts && <FactsBlock f={v.companyFacts} />}
            <RulesList rules={live.rules} answers={answers} onAnswer={(id, val) => setAnswers((a) => ({ ...a, [id]: val }))} />
            {v.changes && <ChangesBlock changes={v.changes} />}
            {v.odds ? (
              <OddsFunnel odds={v.odds} callId={v.callId} />
            ) : (
              <Block title="Odds last round">
                <p className="text-[17px] text-ink-2">Not published: we found no applicant or award counts for a past round.</p>
              </Block>
            )}
            <Lookalikes lookalikes={v.lookalikes} winners={v.winners} />
            {v.winnersTable && v.winnersTable.length > 0 && <WinnersTable rows={v.winnersTable} />}
            <EffortBox effort={v.effort} eurPerHour={v.eurPerHour} />
            <p className="text-[15px] text-ink-3">
              Built {fmtDate(v.createdAt)} from the funder&apos;s own pages. Every quote was checked against the page it links to. Guidance, not
              legal advice: the official call documents prevail.
            </p>
          </div>

          <aside className="flex w-full min-w-0 flex-[1_1_300px] flex-col border-t-2 border-ink lg:max-w-[360px]">
            {v.eurPerHour != null && (
              <Stat label="Per hour of writing" value={eur(v.eurPerHour)} note={<>amount × odds ÷ hours <Derived /></>} />
            )}
            {eff && (
              <Stat label="Effective deadline" labelClass="text-unclear" value={fmtDate(eff.date)} note={<>{days(eff.date)} <Derived /></>}>
                <p className="mt-2 text-[15px] text-ink-2">
                  {eff.why} <Src href={eff.source.url} />
                </p>
              </Stat>
            )}
            {stated && (
              <Stat
                label="Stated deadline"
                value={fmtDate(stated)}
                valueClass={superseded ? "text-ink-3 line-through decoration-2" : ""}
                note={superseded ? `${days(stated)} · see the effective deadline` : days(stated)}
              />
            )}
            <Stat label="Effort" value={`~${v.effort.hours} h`} note="estimate, working shown under Effort" />
            {sources.length > 0 && (
              <div className="border-b border-line py-4">
                <div className="label-caps">Sources on this card ({sources.length})</div>
                <ol className="mt-2.5 flex flex-col gap-2">
                  {sources.map((s, i) => (
                    <li key={s.url} className="flex min-w-0 items-start gap-2 text-sm">
                      <span className="mt-px w-5 shrink-0 text-right font-mono font-semibold">{i + 1}</span>
                      <a href={s.url} target="_blank" rel="noreferrer" className="min-w-0 text-cobalt hover:text-cobalt-dark">
                        <span className="block truncate font-mono font-medium">{host(s.url)} ↗</span>
                        {s.title && <span className="line-clamp-1 text-ink-3">{s.title}</span>}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {aside}
          </aside>
        </div>
      </article>
    </SourceIndex.Provider>
  );
}

function Stat({
  label,
  labelClass = "",
  value,
  valueClass = "",
  note,
  children,
}: {
  label: string;
  labelClass?: string;
  value: string;
  valueClass?: string;
  note?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="border-b border-line py-4">
      <div className={`label-caps ${labelClass}`}>{label}</div>
      <div className={`figure-num mt-0.5 text-[40px] ${valueClass}`}>{value}</div>
      {note && <div className="text-[15px] text-ink-3">{note}</div>}
      {children}
    </div>
  );
}

function FactsBlock({ f }: { f: CompanyFacts }) {
  return (
    <Block title="Company (official register)">
      <p className="text-[17px]">
        <Src href={f.source.url}>{f.name}</Src> · {f.businessId} · {f.legalForm ?? "?"} · registered {f.registered ? fmtDate(f.registered) : "?"} ·{" "}
        {f.city ?? "?"} · {f.active ? "active" : "NOT ACTIVE"}
        {f.flags.length > 0 && <span className="font-semibold text-fail"> · {f.flags.join(", ")}</span>}
      </p>
      {(f.revenueEur != null || f.employees != null) && (
        <p className="mt-1 text-base text-ink-2">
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
