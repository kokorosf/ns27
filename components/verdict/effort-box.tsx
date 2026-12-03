import type { Effort } from "@/lib/types";
import { eur } from "@/lib/ui/format";
import { Block, Derived } from "./parts";

/** "Short proposal and deck, estimate: ~45 h" → ["Short proposal and deck", "~45 h"]; anything else stays whole. */
function split(driver: string): [string, string | null] {
  const m = /^(.*?)[,:]?\s*(?:estimate:?\s*)?(~?\s?\d+(?:[–-]\d+)?\s?h)\.?$/i.exec(driver.trim());
  if (!m) return [driver, null];
  const label = m[1].replace(/^estimate:\s*/i, "").replace(/[,:\s]+$/, "");
  return [label.charAt(0).toUpperCase() + label.slice(1), m[2].replace(/\s+/g, " ")];
}

/** Estimated hours with the working shown, and € per hour when the odds are known. */
export function EffortBox({ effort, eurPerHour }: { effort: Effort; eurPerHour: number | null }) {
  return (
    <Block title="Effort" note="estimate; hour rates are our assumption">
      <p className="mb-3 text-lg">
        About <b>{effort.hours} hours</b> of writing and preparation
        {eurPerHour != null && (
          <>
            , or about <b>{eur(eurPerHour)} per hour</b> (amount × odds ÷ hours) <Derived />
          </>
        )}
        .
      </p>
      {effort.drivers.length > 0 && (
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {effort.drivers.map((d, i) => {
            const [label, hours] = split(d);
            return (
              <li key={i} className="flex justify-between gap-3 border-b border-line py-2.5 text-base">
                <span>{label}</span>
                {hours && <span className="shrink-0 font-mono">{hours}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </Block>
  );
}
