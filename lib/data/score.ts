import type { Verdict } from "@/lib/types";

/**
 * A verdict may be charged for only when it is verified: it has at least one rule,
 * and every rule points at a source page. Anything else is refunded.
 */
export function isVerified(v: Verdict): boolean {
  return v.rules.length > 0 && v.rules.every((r) => typeof r.source?.url === "string" && r.source.url.trim() !== "");
}
