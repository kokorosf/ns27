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
  pass: { label: "pass", cls: "border-pass/40 bg-pass-soft text-ink" },
  fail: { label: "fail", cls: "border-fail/40 bg-fail-soft text-ink" },
  unclear: { label: "still unclear", cls: "border-unclear/40 bg-unclear-soft text-ink" },
} as const;

/** "EUR 250,000", "TRL 6", "3 partners": currency and scale units go first, counted things after. */
function withUnit(n: number, unit: string | null): string {
  const num = n.toLocaleString("en-GB");
  if (!unit) return num;
  return /^(EUR|TRL)$/i.test(unit) ? `${unit} ${num}` : `${num} ${unit}`;
}

const btn = (on: boolean) =>
  `min-h-11 rounded-lg border-[1.5px] px-4 text-[15px] font-medium ${on ? "border-brand bg-brand text-white" : "border-line-strong bg-white text-ink hover:border-ink"}`;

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
    <div className={`mt-3 rounded-lg border-[1.5px] border-dashed p-3.5 ${value != null && value !== "" ? "border-brand bg-brand-soft" : "border-line-strong bg-white"}`}>
      {/* A <label> names the field it points at, so it points only at a real field (number or text box); buttons keep their own
          words as names and are grouped under the question instead. */}
      {input.kind === "number" || input.kind === "text" ? (
        <label htmlFor={id} className="label-caps block">
          Ask the client
        </label>
      ) : (
        <span className="label-caps block">Ask the client</span>
      )}
      <p id={`${id}-q`} className="mt-1 text-base font-semibold">
        {ask.question}
      </p>
      <div
        role={input.kind === "yesno" || input.kind === "choice" ? "group" : undefined}
        aria-labelledby={input.kind === "yesno" || input.kind === "choice" ? `${id}-q` : undefined}
        className="mt-2.5 flex flex-wrap items-center gap-2"
      >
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
              className="h-11 w-40 rounded-lg border-[1.5px] border-[#7d9494] bg-white px-3 text-base tabular-nums"
            />
            {input.unit && <span className="text-[15px] text-ink-2">{input.unit}</span>}
            {typeof value === "number" && Math.abs(value) >= 1000 && (
              <span className="font-mono text-sm tabular-nums text-ink-3">({value.toLocaleString("en-GB")})</span>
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
              className="w-full max-w-xl rounded-lg border-[1.5px] border-[#7d9494] bg-white px-3 py-2 text-base"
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
          <button type="button" onClick={() => onChange(null)} className="min-h-11 px-1 text-sm text-ink-3 underline hover:text-ink">
            clear
          </button>
        )}
      </div>
      {input.kind === "number" && (
        <p className="mt-1.5 text-sm text-ink-3">
          Passes when the answer is {OP_WORDS[input.op]} {withUnit(input.threshold, input.unit)}.
        </p>
      )}
      {input.kind === "text" && current && check?.judged && (
        <div className={`mt-2.5 animate-rise rounded-lg border-[1.5px] px-3.5 py-2.5 text-[15px] ${VERDICT_TEXT[check.judged.status].cls}`}>
          <span className="font-semibold">Claude Opus: {VERDICT_TEXT[check.judged.status].label}.</span> {check.judged.why}
          {check.judged.followUp && <div className="mt-1">Ask next: {check.judged.followUp}</div>}
        </div>
      )}
      {input.kind === "text" && check?.judged && !current && typeof value === "string" && value.trim() && (
        <p className="mt-1.5 text-sm text-ink-3">The answer changed since it was checked: check it again to re-mark the rule.</p>
      )}
      {input.kind === "text" && typeof check?.state === "object" && <p className="mt-1.5 text-sm font-medium text-fail">{check.state.error}</p>}
      {input.kind === "text" && !check?.judged && check?.state === undefined && (
        <p className="mt-1.5 text-sm text-ink-3">Claude Opus reads the answer against the funder&apos;s words and re-marks the rule. No credit.</p>
      )}
    </div>
  );
}
