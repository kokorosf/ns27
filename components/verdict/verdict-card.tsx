import type { CallSummary, CompanyFacts, Verdict } from "@/lib/types";
import { daysUntil, eur, fmtDate } from "@/lib/ui/format";
import { EffortBox } from "./effort-box";
import { Lookalikes } from "./lookalikes";
import { OddsFunnel } from "./odds-funnel";
import { Block, Derived, Src } from "./parts";
import { RulesList } from "./rules-list";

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

/** The unlocked card, top to bottom: verdict + € per hour, deadlines, rules, odds, winners like you, effort. */
export function VerdictCard({ call, v }: { call: CallSummary | null; v: Verdict }) {
  const badge = BADGE[v.recommendation];
  const stated = call?.deadline ?? null;
  return (
    <article className="space-y-6 rounded-xl border border-zinc-900 bg-white p-5">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`rounded-full border px-3 py-1 text-sm font-semibold ${badge.cls}`}>{badge.label}</span>
          {v.eurPerHour != null && (
            <span className="text-sm text-zinc-600">
              ≈ <span className="font-semibold text-zinc-900">{eur(v.eurPerHour)}</span> per hour of writing <Derived />
            </span>
          )}
          <span className="ml-auto rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600">1 credit ✓</span>
        </div>
        <p className="mt-3 text-lg font-medium">{v.headline}</p>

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
      <RulesList rules={v.rules} />
      {v.odds ? (
        <OddsFunnel odds={v.odds} callId={v.callId} />
      ) : (
        <Block title="Odds last round">
          <p className="text-sm text-zinc-600">Not published: we found no applicant or award counts for a past round.</p>
        </Block>
      )}
      <Lookalikes lookalikes={v.lookalikes} winners={v.winners} />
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
