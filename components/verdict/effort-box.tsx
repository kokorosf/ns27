import type { Effort } from "@/lib/types";
import { eur } from "@/lib/ui/format";
import { Block, Derived } from "./parts";

/** Estimated hours with the working shown, and € per hour when the odds are known. */
export function EffortBox({ effort, eurPerHour }: { effort: Effort; eurPerHour: number | null }) {
  return (
    <Block title="Effort" note="estimate; hour rates are our assumption">
      <p className="text-sm">
        About <span className="font-semibold">{effort.hours} hours</span> of writing and preparation
        {eurPerHour != null && (
          <>
            , or about <span className="font-semibold">{eur(eurPerHour)} per hour</span> (amount × odds ÷ hours) <Derived />
          </>
        )}
        .
      </p>
      {effort.drivers.length > 0 && (
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-zinc-600">
          {effort.drivers.map((d, i) => (
            <li key={i}>{d}</li>
          ))}
        </ul>
      )}
    </Block>
  );
}
