"use client";

import type { ClientQuestion } from "@/lib/types";

type Answer = boolean | number | string | null;

/** About 100 stops across the range, so a 0 to 1,000,000 EUR slider moves in 10,000s, a 1 to 9 TRL slider in 1s. */
function sliderStep(min: number, max: number): number {
  const span = max - min;
  if (span <= 100) return 1;
  const raw = span / 100;
  const pow = 10 ** Math.floor(Math.log10(raw));
  return Math.ceil(raw / pow) * pow;
}

/** "EUR 250,000", "TRL 6", "3 partners": currency and scale units go first, counted things after. */
function withUnit(n: number, unit: string | null): string {
  const num = n.toLocaleString("en-GB");
  if (!unit) return num;
  return /^(EUR|TRL)$/i.test(unit) ? `${unit} ${num}` : `${num} ${unit}`;
}

const btn = (on: boolean) =>
  `min-h-11 rounded-lg border-[1.5px] px-4 text-[15px] font-medium ${on ? "border-cobalt bg-cobalt text-white" : "border-line-strong bg-white text-ink hover:border-ink"}`;

/** One question for the client, shown under the rule it settles. The control follows the input kind. */
export function ClientQuestionInput({ ask, value, onChange }: { ask: ClientQuestion; value: Answer | undefined; onChange: (v: Answer) => void }) {
  const input = ask.input;
  const id = `ask-${ask.id}`;
  return (
    <div className={`mt-3 rounded-lg border-[1.5px] border-dashed p-3.5 ${value != null && value !== "" ? "border-cobalt bg-cobalt-soft" : "border-line-strong bg-white"}`}>
      <label htmlFor={id} className="label-caps block">
        Ask the client
      </label>
      <p className="mt-1 text-base font-semibold">{ask.question}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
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

        {input.kind === "number" &&
          (input.min != null && input.max != null ? (
            <>
              <input
                id={id}
                type="range"
                min={input.min}
                max={input.max}
                step={sliderStep(input.min, input.max)}
                value={typeof value === "number" ? value : input.min}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-56 accent-cobalt"
              />
              <span className="min-w-16 font-mono text-[15px] tabular-nums">
                {typeof value === "number" ? withUnit(value, input.unit) : "not answered"}
              </span>
            </>
          ) : (
            <>
              <input
                id={id}
                type="number"
                inputMode="decimal"
                value={typeof value === "number" ? value : ""}
                onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
                className="h-11 w-40 rounded-lg border border-line-strong px-3 text-[15px]"
              />
              {input.unit && <span className="text-[15px] text-ink-2">{input.unit}</span>}
            </>
          ))}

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
          <input
            id={id}
            type="text"
            placeholder={input.placeholder ?? "Note the client's answer"}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value || null)}
            className="h-11 w-full max-w-md rounded-lg border border-line-strong px-3 text-[15px]"
          />
        )}

        {value != null && value !== "" && input.kind !== "text" && (
          <button type="button" onClick={() => onChange(null)} className="min-h-11 px-2 text-sm text-ink-3 underline hover:text-ink">
            clear
          </button>
        )}
      </div>
      {input.kind === "number" && (
        <p className="mt-1.5 text-sm text-ink-3">
          Passes when the answer is {input.op} {withUnit(input.threshold, input.unit)}.
        </p>
      )}
      {input.kind === "text" && <p className="mt-1.5 text-sm text-ink-3">Kept as a note: it doesn&apos;t change the rule.</p>}
    </div>
  );
}
