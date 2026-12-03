import type { Odds } from "@/lib/types";
import { pct, pct1 } from "@/lib/ui/format";
import { Block, Src } from "./parts";

/**
 * Applied → Interviewed → Funded, with the rate at each stage (Koko's idea 1): where applicants drop out
 * says more than one overall percentage. Rates are computed from the published counts, never invented.
 */
export function OddsFunnel({ odds, callId }: { odds: Odds; callId: string }) {
  const first = odds.stages[0]?.count ?? 0;
  const wholeRound = callId.startsWith("eic-challenge"); // a Challenge card shows the whole Accelerator round's funnel
  return (
    <Block title={`Odds last round · ${odds.round}`} note={wholeRound ? "whole Accelerator round, not this Challenge alone" : undefined}>
      <div className="space-y-1.5">
        {odds.stages.map((s, i) => {
          const prev = i > 0 ? odds.stages[i - 1].count : null;
          return (
            <div key={`${s.label}-${i}`} className="flex items-center gap-2 text-sm">
              <span className="w-24 shrink-0 text-zinc-600">{s.label}</span>
              <div className="h-5 flex-1 rounded bg-zinc-100">
                <div className="h-5 rounded bg-zinc-800" style={{ width: `${first ? Math.max(2, (s.count / first) * 100) : 0}%` }} />
              </div>
              <span className="w-12 shrink-0 text-right font-medium tabular-nums">{s.count}</span>
              <span className="w-24 shrink-0 text-right text-xs text-zinc-500 tabular-nums">
                {prev ? `${pct(s.count / prev)} of ${odds.stages[i - 1].label.toLowerCase()}` : ""}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-sm text-zinc-600">
        <span className="font-semibold text-zinc-900">{pct1(odds.successRate)}</span> of applications were funded overall. A past-round base
        rate, not a prediction for this company. <Src href={odds.source.url} />
      </p>
    </Block>
  );
}
