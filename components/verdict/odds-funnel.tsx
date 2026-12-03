"use client";

import { CountUp, useInView } from "@/components/motion/count-up";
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
  const last = odds.stages.length - 1;
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <Block title="Odds last round" note={`${odds.round}${wholeRound ? " · whole Accelerator round, not this Challenge alone" : ""}`}>
      <div ref={ref} className="grid gap-y-6" style={{ gridTemplateColumns: `repeat(${Math.max(odds.stages.length, 1)}, minmax(0, 1fr))` }}>
        {odds.stages.map((s, i) => {
          const prev = i > 0 ? odds.stages[i - 1] : null;
          const width = first ? Math.max(1.5, (s.count / first) * 100) : 0;
          return (
            <div key={`${s.label}-${i}`} className={`min-w-0 px-3 sm:px-5 ${i === 0 ? "pl-0 sm:pl-0" : "border-l border-line"}`}>
              <div className="label-caps truncate">{s.label}</div>
              <div className={`figure-num text-4xl sm:text-[56px] ${i === last ? "text-brand" : ""}`}>
                <CountUp value={s.count} duration={900 + i * 250} />
              </div>
              <div className="mt-2.5 h-2.5 bg-line">
                <div
                  className={`h-2.5 origin-left ${i === last ? "bg-brand" : "bg-ink"} ${seen ? "animate-grow" : "scale-x-0"}`}
                  style={{ width: `${width}%`, animationDelay: `${i * 180}ms` }}
                />
              </div>
              {prev && prev.count > 0 && (
                <div className="mt-1.5 text-[15px] text-ink-3">
                  {pct(s.count / prev.count)} of {prev.label.toLowerCase()}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-[17px] text-ink-2">
        <b className="text-ink">{pct1(odds.successRate)}</b> of applications were funded overall. A past-round base rate, not a prediction for this
        company. <Src href={odds.source.url} />
      </p>
    </Block>
  );
}
