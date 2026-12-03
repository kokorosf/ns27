import type { Recommendation, Rule, Verdict, VerdictSummary } from "@/lib/types";

/**
 * A verdict may be charged for only when it is verified: it has at least one rule,
 * and every rule points at a source page. Anything else is refunded.
 */
export function isVerified(v: Verdict): boolean {
  return v.rules.length > 0 && v.rules.every((r) => typeof r.source?.url === "string" && r.source.url.trim() !== "");
}

/** Expected euros per hour of writing: amount × success rate ÷ hours, rounded to whole euros. */
export function eurPerHour(amountEur: number | null, successRate: number | null, hours: number): number | null {
  if (amountEur == null || successRate == null || !(hours > 0)) return null;
  return Math.round((amountEur * successRate) / hours);
}

/** Any failed rule means don't apply; any unclear rule means apply after fixing it; otherwise apply. */
export function recommendationFor(rules: Rule[]): Recommendation {
  if (rules.some((r) => r.status === "fail")) return "dont_apply";
  if (rules.some((r) => r.status === "unclear")) return "apply_with_fixes";
  return "apply";
}

/**
 * The badge in plain words. Unclear rules are split into facts to confirm (one question settles them) and open
 * conditions (work the company must do), so a card that is "unclear" on size and country reads as
 * "Eligible if 2 facts check out", not as a shrug.
 */
export function verdictSummary(rules: Pick<Rule, "status" | "unclearKind">[]): VerdictSummary {
  const blockers = rules.filter((r) => r.status === "fail").length;
  const unclear = rules.filter((r) => r.status === "unclear");
  const openConditions = unclear.filter((r) => r.unclearKind === "condition").length;
  const factsToConfirm = unclear.length - openConditions;
  const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
  let label: string;
  if (blockers > 0) label = `Don't apply yet: ${n(blockers, "blocker", "blockers")}`;
  else if (openConditions > 0)
    label = `Apply after ${n(openConditions, "open condition", "open conditions")}${factsToConfirm ? ` · confirm ${n(factsToConfirm, "fact", "facts")}` : ""}`;
  else if (factsToConfirm > 0) label = `Eligible if ${n(factsToConfirm, "fact checks out", "facts check out")}`;
  else label = "Eligible: every rule checked passes";
  return { label, blockers, factsToConfirm, openConditions };
}
