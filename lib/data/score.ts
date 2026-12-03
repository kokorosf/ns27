import type { Recommendation, Rule, Verdict } from "@/lib/types";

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
