import type { ClientAnswers, ClientInput, Recommendation, Rule, RuleStatus, Verdict, VerdictSummary } from "@/lib/types";
import { recommendationFor, verdictSummary } from "./score";

// Client-side "what if": apply the client's answers to a verdict's rules and recompute the recommendation.
// Pure and free (no credit, no network), so the screen can update live as the consultant clicks. A written answer is the
// exception: Claude Opus judges it on the server (/api/calls/[id]/answer), and its status comes in through `judged`.

/** The status an answer leads to, or null when the answer doesn't settle it here (no answer; free text, which Claude judges). */
export function statusFromAnswer(input: ClientInput, answer: boolean | number | string | null | undefined): RuleStatus | null {
  if (answer === null || answer === undefined || answer === "") return null;
  switch (input.kind) {
    case "yesno":
      return typeof answer === "boolean" ? (answer === input.passIf ? "pass" : "fail") : null;
    case "number": {
      const n = typeof answer === "number" ? answer : Number(answer);
      if (!Number.isFinite(n)) return null;
      const t = input.threshold;
      const ok = { "<": n < t, "<=": n <= t, ">": n > t, ">=": n >= t, "==": n === t }[input.op];
      return ok ? "pass" : "fail";
    }
    case "choice":
      return input.options.find((o) => o.label === answer)?.status ?? null;
    case "text":
      return null;
  }
}

export interface AnsweredRule extends Rule {
  /** The status before any answer, for showing what changed. */
  originalStatus: RuleStatus;
  answered: boolean;
}

/** Claude Opus's status for a written answer, kept with the exact text it judged: editing the answer drops it. */
export type TextJudgements = Record<string, { answer: string; status: RuleStatus }>;

export function applyAnswers(
  v: Verdict,
  answers: ClientAnswers,
  judged: TextJudgements = {},
): { rules: AnsweredRule[]; recommendation: Recommendation; summary: VerdictSummary; changed: boolean } {
  const rules = v.rules.map((r): AnsweredRule => {
    let s = r.ask ? statusFromAnswer(r.ask.input, answers[r.ask.id]) : null;
    if (s === null && r.ask?.input.kind === "text") {
      const j = judged[r.ask.id];
      const a = answers[r.ask.id];
      if (j && typeof a === "string" && a.trim() === j.answer) s = j.status;
    }
    return { ...r, originalStatus: r.status, status: s ?? r.status, answered: s !== null };
  });
  const recommendation = recommendationFor(rules);
  return { rules, recommendation, summary: verdictSummary(rules), changed: recommendation !== v.recommendation };
}
