import type { EffectiveDeadline } from "@/lib/types";

// The EIC Accelerator's real deadline is earlier than the stated cut-off: a company first needs a
// GO on its short proposal. Short proposals are "grouped into monthly batches, with evaluations
// starting in the first week of each month", with results "within 4 to 6 weeks" (EIC announcement,
// 16 November 2026). So: next batch = 1st of next month, answer by batch + 6 weeks, and the first
// full-proposal cut-off after that is the effective deadline. This is our derivation, labelled as such.

const EIC_SOURCE = {
  url: "https://eic.ec.europa.eu/news/european-innovation-council-selects-35-deep-tech-companies-its-accelerator-support-2026-11-16_en",
  title: "EIC announcement, 16 November 2026 (short-proposal batches and timing)",
};

/** Full-proposal cut-offs, 17:00 Brussels time (EIC Work Programme 2027 info day). */
const EIC_CUTOFFS_2027 = ["2027-01-20", "2027-03-17", "2027-09-01", "2027-11-04"];

const EIC_IDS = new Set(["eic-accelerator", "eic-challenge-smart-cities"]);

export function effectiveDeadlineFor(callId: string, today = new Date()): EffectiveDeadline | null {
  if (!EIC_IDS.has(callId)) return null;

  const nextBatch = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1));
  const answerBy = new Date(nextBatch.getTime() + 6 * 7 * 24 * 3600 * 1000);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const cutoff = EIC_CUTOFFS_2027.find((c) => c >= iso(answerBy));
  if (!cutoff) return null;

  const stated = EIC_CUTOFFS_2027.find((c) => c >= iso(today));
  const missed = stated && stated !== cutoff ? ` The ${fmt(stated)} cut-off is out of reach.` : "";
  return {
    date: cutoff,
    why:
      `Derived: a short proposal must get a GO first. The next monthly batch starts ${fmt(iso(nextBatch))}, ` +
      `with an answer by about ${fmt(iso(answerBy))}, so the first reachable full-proposal cut-off is ${fmt(cutoff)}.${missed} ` +
      `Submit the short proposal before ${fmt(iso(nextBatch))}.`,
    source: EIC_SOURCE,
  };
}

function fmt(d: string): string {
  return new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
