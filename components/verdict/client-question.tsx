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
  `rounded-md border px-3 py-1 text-sm ${on ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white text-zinc-800 hover:border-zinc-500"}`;

/** One question for the client, shown under the rule it settles. The control follows the input kind. */
export function ClientQuestionInput({ ask, value, onChange }: { ask: ClientQuestion; value: Answer | undefined; onChange: (v: Answer) => void }) {
  const input = ask.input;
  const id = `ask-${ask.id}`;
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
                className="w-48 accent-zinc-900"
              />
              <span className="min-w-16 text-sm tabular-nums">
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
                className="w-36 rounded-md border border-zinc-300 px-2 py-1 text-sm"
              />
              {input.unit && <span className="text-sm text-zinc-600">{input.unit}</span>}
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
            className="w-full max-w-md rounded-md border border-zinc-300 px-2 py-1 text-sm"
          />
        )}

        {value != null && value !== "" && input.kind !== "text" && (
          <button type="button" onClick={() => onChange(null)} className="text-xs text-zinc-500 underline">
            clear
          </button>
        )}
      </div>
      {input.kind === "number" && (
        <p className="mt-1 text-xs text-zinc-500">
          Passes when the answer is {input.op} {withUnit(input.threshold, input.unit)}.
        </p>
      )}
      {input.kind === "text" && <p className="mt-1 text-xs text-zinc-500">Kept as a note: it doesn&apos;t change the rule.</p>}
    </div>
  );
}
