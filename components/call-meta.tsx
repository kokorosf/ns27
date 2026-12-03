import { Clock, Repeat } from "lucide-react";
import type { CallSummary } from "@/lib/types";
import { daysUntil, eur, fmtDate } from "@/lib/ui/format";

/** Deadline · amount line for a call, with the "not open yet" badge for recurring calls (free fields only). */
export function CallMeta({ call }: { call: CallSummary }) {
  const d = call.deadline ? daysUntil(call.deadline) : null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-[17px]">
      {call.deadline && (
        <span>
          Deadline <span className="font-semibold">{fmtDate(call.deadline)}</span>
          {d != null && d >= 0 && <span className="text-ink-3"> ({d} days)</span>}
        </span>
      )}
      {call.amountEur != null && (
        <span>
          Up to <span className="font-semibold">{eur(call.amountEur)}</span>
        </span>
      )}
      <CallBadges call={call} />
    </div>
  );
}

/** "Not open yet, expected around …" and "recurring" badges. Free fields; text plus an icon, never colour alone. */
export function CallBadges({ call }: { call: CallSummary }) {
  const notOpen = !call.deadline && call.recurring?.nextExpected;
  const recurring = call.recurring && call.recurring.pastOpenings.length > 1;
  if (!notOpen && !recurring) return null;
  return (
    <>
      {notOpen && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[15px] font-medium text-brand-dark">
          <Clock aria-hidden className="size-4" />
          not open yet, expected around {fmtDate(call.recurring!.nextExpected!)} (derived from earlier editions, Keenable Time Machine)
        </span>
      )}
      {recurring && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-wash px-3 py-1 text-[15px] font-medium text-ink-2">
          <Repeat aria-hidden className="size-4" />
          recurring: opened {call.recurring!.pastOpenings.length} times since {call.recurring!.pastOpenings[0].slice(0, 4)}
        </span>
      )}
    </>
  );
}
