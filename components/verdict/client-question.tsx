"use client";

import type { AnswerJudgement, ClientQuestion } from "@/lib/types";

type Answer = boolean | number | string | null;

/** A written answer's check by Claude Opus: the judgement and the exact text it judged, "busy", or an error to show. */
export interface TextCheck {
  judged?: AnswerJudgement & { answer: string };
  state?: "busy" | { error: string };
}

const OP_WORDS = { "<": "less than", "<=": "at most", ">": "more than", ">=": "at least", "==": "exactly" } as const;

const VERDICT_TEXT = {
  pass: { label: "pass", cls: "border-emerald-300 bg-emerald-50 text-emerald-900" },
  fail: { label: "fail", cls: "border-red-300 bg-red-50 text-red-900" },
  unclear: { label: "still unclear", cls: "border-amber-300 bg-amber-50 text-amber-900" },
} as const;

/** "EUR 250,000", "TRL 6", "3 partners": currency and scale units go first, counted things after. */
function withUnit(n: number, unit: string | null): string {
  const num = n.toLocaleString("en-GB");
  if (!unit) return num;
  return /^(EUR|TRL)$/i.test(unit) ? `${unit} ${num}` : `${num} ${unit}`;
}

const btn = (on: boolean) =>
  `rounded-md border px-3 py-1 text-sm ${on ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white text-zinc-800 hover:border-zinc-500"}`;

/** One question for the client, shown under the rule it settles. The control follows the input kind. */
export function ClientQuestionInput({
  ask,
  value,
  onChange,
  check,
  onCheck,
}: {
  ask: ClientQuestion;
  value: Answer | undefined;
  onChange: (v: Answer) => void;
  check?: TextCheck;
  onCheck?: () => void;
}) {
  const input = ask.input;
  const id = `ask-${ask.id}`;
  // The judgement belongs to the text on screen only if the consultant hasn't edited it since.
  const current = !!check?.judged && typeof value === "string" && value.trim() === check.judged.answer;
  return (
    <div className="mt-2 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-3">
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wide text-zinc-500">
        Ask the client
      </label>
      <p className="mt-1 text-sm font-medium">{ask.question}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {input.kind === "yesno" && (
          <>
            <button id={id} type="button" className={btn(value === true)} onClick={() => onChange(value === true ? null : true)}>
              Yes
            </button>
            <button type="button" className={btn(value === false)} onClick={() => onChange(value === false ? null : false)}>
              No
            </button>
          </>
        )}

        {input.kind === "number" && (
          <>
            <input
              id={id}
              type="number"
              inputMode="decimal"
              min={input.min ?? undefined}
              max={input.max ?? undefined}
              placeholder="Number"
              value={typeof value === "number" ? value : ""}
              onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
              className="w-40 rounded-md border border-zinc-300 bg-white px-2 py-1 text-base tabular-nums"
            />
            {input.unit && <span className="text-sm text-zinc-600">{input.unit}</span>}
            {typeof value === "number" && Math.abs(value) >= 1000 && (
              <span className="text-sm tabular-nums text-zinc-500">({value.toLocaleString("en-GB")})</span>
            )}
          </>
        )}

        {input.kind === "choice" &&
          input.options.map((o, i) => (
            <button
              key={o.label}
              id={i === 0 ? id : undefined}
              type="button"
              className={btn(value === o.label)}
              onClick={() => onChange(value === o.label ? null : o.label)}
            >
              {o.label}
            </button>
          ))}

        {input.kind === "text" && (
          <div className="w-full space-y-2">
            <textarea
              id={id}
              rows={3}
              maxLength={1000}
              placeholder={input.placeholder ?? "Write the client's answer"}
              value={typeof value === "string" ? value : ""}
              onChange={(e) => onChange(e.target.value || null)}
              className="w-full max-w-xl rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm"
            />
            <button
              type="button"
              onClick={onCheck}
              disabled={!onCheck || typeof value !== "string" || !value.trim() || check?.state === "busy" || current}
              className={`${btn(false)} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {check?.state === "busy" ? "Checking with Claude Opus…" : current ? "Checked" : "Check the answer"}
            </button>
          </div>
        )}

        {value != null && value !== "" && input.kind !== "text" && (
          <button type="button" onClick={() => onChange(null)} className="text-xs text-zinc-500 underline">
            clear
          </button>
        )}
      </div>
      {input.kind === "number" && (
        <p className="mt-1 text-xs text-zinc-500">
          Passes when the answer is {OP_WORDS[input.op]} {withUnit(input.threshold, input.unit)}.
        </p>
      )}
      {input.kind === "text" && current && check?.judged && (
        <div className={`mt-2 rounded-md border p-2 text-sm ${VERDICT_TEXT[check.judged.status].cls}`}>
          <span className="font-semibold">Claude Opus: {VERDICT_TEXT[check.judged.status].label}.</span> {check.judged.why}
          {check.judged.followUp && <div className="mt-1">Ask next: {check.judged.followUp}</div>}
        </div>
      )}
      {input.kind === "text" && check?.judged && !current && typeof value === "string" && value.trim() && (
        <p className="mt-1 text-xs text-zinc-500">The answer changed since it was checked: check it again to re-mark the rule.</p>
      )}
      {input.kind === "text" && typeof check?.state === "object" && <p className="mt-1 text-xs text-red-700">{check.state.error}</p>}
      {input.kind === "text" && !check?.judged && check?.state === undefined && (
        <p className="mt-1 text-xs text-zinc-500">Claude Opus reads the answer against the funder&apos;s words and re-marks the rule. No credit.</p>
      )}
    </div>
  );
}
