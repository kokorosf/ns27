"use client";

import type { AnsweredRule } from "@/lib/data/answers";
import type { ClientAnswers, RuleStatus } from "@/lib/types";
import { ClientQuestionInput, type TextCheck } from "./client-question";
import { Block, Src } from "./parts";

const MARK = {
  pass: { sign: "✓", cls: "bg-pass-soft text-pass", label: "pass" },
  fail: { sign: "✗", cls: "bg-fail-soft text-fail", label: "fail" },
  unclear: { sign: "?", cls: "bg-unclear-soft text-unclear", label: "unclear" },
} as const;

/**
 * Each rule: ✓ / ✗ / ?, the funder's own words, why it passes or fails for this company, and the source.
 * A fail or unclear rule can carry a question for the client; the answer re-marks the rule here, in the browser.
 */
export function RulesList({
  rules,
  answers,
  onAnswer,
  checks = {},
  onCheck,
}: {
  rules: AnsweredRule[];
  answers: ClientAnswers;
  onAnswer: (id: string, v: ClientAnswers[string]) => void;
  checks?: Record<string, TextCheck>;
  onCheck?: (id: string) => void;
}) {
  const n = (s: RuleStatus) => rules.filter((r) => r.status === s).length;
  const asked = rules.filter((r) => r.ask).length;
  return (
    <Block
      title={`Rules, quoted from the funder (${rules.length})`}
      note={
        <span className="text-base text-ink">
          <b className="text-pass">{n("pass")} pass</b> · <b className="text-fail">{n("fail")} fail</b> ·{" "}
          <b className="text-unclear">{n("unclear")} unclear</b>
          {asked ? ` · ${asked} to ask the client` : ""}
        </span>
      }
    >
      <ul className="-mt-4">
        {rules.map((r, i) => {
          const m = MARK[r.status];
          const moved = r.answered && r.status !== r.originalStatus;
          return (
            <li key={i} className="stagger flex animate-rise gap-4 border-b border-line py-5" style={{ "--i": i, "--d": "640ms" } as React.CSSProperties}>
              <span
                key={r.status}
                aria-label={m.label}
                className={`grid size-9 shrink-0 place-items-center rounded-lg text-lg font-extrabold ${moved ? "animate-pop" : ""} ${m.cls}`}
              >
                {m.sign}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-lg font-semibold leading-snug">
                  {r.text}
                  {r.status !== "pass" && (
                    <span className={`ml-2 text-sm font-bold uppercase tracking-wide ${r.status === "fail" ? "text-fail" : "text-unclear"}`}>{m.label}</span>
                  )}
                  {moved && (
                    <span className="ml-2 rounded bg-brand-soft px-1.5 py-0.5 text-sm font-medium text-brand-dark">
                      was {MARK[r.originalStatus].label}, now {m.label} from the client&apos;s answer
                    </span>
                  )}
                </div>
                {r.source.quote && <blockquote className="my-2 rounded-md bg-wash px-3.5 py-2.5 text-[17px] leading-relaxed text-ink-2">“{r.source.quote}”</blockquote>}
                <div className="text-base text-ink-2">
                  {r.why} <Src href={r.source.url} />
                </div>
                {r.ask && (
                  <ClientQuestionInput
                    ask={r.ask}
                    value={answers[r.ask.id]}
                    onChange={(v) => onAnswer(r.ask!.id, v)}
                    check={checks[r.ask.id]}
                    onCheck={onCheck ? () => onCheck(r.ask!.id) : undefined}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Block>
  );
}
