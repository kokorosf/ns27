import type { CallSummary } from "@/lib/types";
import { daysUntil, eur, fmtDate } from "@/lib/ui/format";

/** Deadline · amount line for a call, with the "not open yet" badge for recurring calls (free fields only). */
export function CallMeta({ call }: { call: CallSummary }) {
  const d = call.deadline ? daysUntil(call.deadline) : null;
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-500">
      <span>{call.funder}</span>
      {call.deadline && (
        <span>
          · deadline {fmtDate(call.deadline)}
          {d != null && d >= 0 && ` (${d} days)`}
        </span>
      )}
      {call.amountEur != null && <span>· up to {eur(call.amountEur)}</span>}
      {!call.deadline && call.recurring?.nextExpected && (
        <span className="rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-900">
          not open yet, expected around {fmtDate(call.recurring.nextExpected)} (derived)
        </span>
      )}
      {call.recurring && call.recurring.pastOpenings.length > 1 && (
        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700">
          recurring: opened {call.recurring.pastOpenings.length} times since {call.recurring.pastOpenings[0].slice(0, 4)}
        </span>
      )}
    </div>
  );
}
