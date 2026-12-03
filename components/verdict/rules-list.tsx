"use client";

import type { AnsweredRule } from "@/lib/data/answers";
import type { ClientAnswers, RuleStatus } from "@/lib/types";
import { ClientQuestionInput, type TextCheck } from "./client-question";
import { Block, Src } from "./parts";

const MARK = {
  pass: { sign: "✓", cls: "bg-emerald-100 text-emerald-800", label: "pass" },
  fail: { sign: "✗", cls: "bg-red-100 text-red-800", label: "fail" },
  unclear: { sign: "?", cls: "bg-amber-100 text-amber-800", label: "unclear" },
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
      note={`${n("pass")} pass · ${n("fail")} fail · ${n("unclear")} unclear${asked ? ` · ${asked} to ask the client` : ""}`}
    >
      <ul className="space-y-4">
        {rules.map((r, i) => {
          const m = MARK[r.status];
          const moved = r.answered && r.status !== r.originalStatus;
          return (
            <li key={i} className="flex gap-3">
              <span
                aria-label={m.label}
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${m.cls}`}
              >
                {m.sign}
              </span>
              <div className="min-w-0 flex-1 text-sm">
                <div className="font-medium">
                  {r.text}
                  {r.status === "unclear" && <span className="ml-2 text-xs font-normal text-amber-800">unclear</span>}
                  {moved && (
                    <span className="ml-2 rounded bg-sky-100 px-1.5 py-0.5 text-xs font-normal text-sky-900">
                      was {MARK[r.originalStatus].label}, now {m.label} from the client&apos;s answer
                    </span>
                  )}
                </div>
                {r.source.quote && (
                  <blockquote className="mt-1 border-l-2 border-zinc-200 pl-2 italic text-zinc-600">“{r.source.quote}”</blockquote>
                )}
                <div className="mt-1 text-zinc-600">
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
