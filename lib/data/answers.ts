import type { ClientAnswers, ClientInput, Recommendation, Rule, RuleStatus, Verdict } from "@/lib/types";
import { recommendationFor } from "./score";

// Client-side "what if": apply the client's answers to a verdict's rules and recompute the recommendation.
// Pure and free (no credit, no network), so the screen can update live as the consultant clicks.

/** The status an answer leads to, or null when the answer doesn't settle the rule (no answer, free text). */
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

export function applyAnswers(v: Verdict, answers: ClientAnswers): { rules: AnsweredRule[]; recommendation: Recommendation; changed: boolean } {
  const rules = v.rules.map((r): AnsweredRule => {
    const s = r.ask ? statusFromAnswer(r.ask.input, answers[r.ask.id]) : null;
    return { ...r, originalStatus: r.status, status: s ?? r.status, answered: s !== null };
  });
  const recommendation = recommendationFor(rules);
  return { rules, recommendation, changed: recommendation !== v.recommendation };
}
