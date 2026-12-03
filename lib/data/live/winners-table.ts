import fs from "node:fs";
import path from "node:path";
import type { WinnerProfile } from "@/lib/types";

// Past winners profiled from their own websites with Keenable SELECT (scripts/winners-table.ts).
// Precomputed per call, because a SELECT run takes 30–90 s: the verdict only reads the saved table.

export type { WinnerProfile };

/** The saved winners table for a call, or null if none was precomputed. */
export function loadWinnersTable(callId: string): WinnerProfile[] | null {
  if (!/^[a-z0-9-]+$/.test(callId)) return null;
  const file = path.join(process.cwd(), "data", "winners", `${callId}.json`);
  try {
    const rows = JSON.parse(fs.readFileSync(file, "utf8")) as unknown;
    return Array.isArray(rows) ? (rows as WinnerProfile[]).map(withoutPeople) : null;
  } catch {
    return null;
  }
}

// Project pages name their coordinators. The card is about organisations, so sentences naming a person
// (by title) are dropped from the text fields and the evidence.
const PERSON = /\b(Prof\.?|Professor|Dr\.?|PhD|Mr\.?|Ms\.?|Mrs\.?)\s+[A-Z][a-z]+/;
function scrub(text: string | null): string | null {
  if (!text) return text;
  const kept = text.split(/(?<=[.;])\s+/).filter((part) => !PERSON.test(part));
  return kept.length ? kept.join(" ") : null;
}
function withoutPeople(w: WinnerProfile): WinnerProfile {
  return {
    ...w,
    product: scrub(w.product),
    customers: scrub(w.customers),
    stage: scrub(w.stage),
    evidence: w.evidence.filter((e) => !PERSON.test(e.quote)),
  };
}
