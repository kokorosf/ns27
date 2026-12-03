// Time Machine runs: the company's address carries the date, "https://antora.energy/#as-of=2025-11-20", so the scan,
// the company page, the paid unlock, the stored verdict and any refund are all kept apart from today's run of the
// same company without a second key. The fragment never reaches the company's server: it is cut before any fetch.

const RE = /#as-of=(\d{4}-\d{2}-\d{2})$/;

export function splitAsOf(u: string): { url: string; asOf: string | null } {
  const m = u.match(RE);
  return m && m.index != null ? { url: u.slice(0, m.index), asOf: m[1] } : { url: u, asOf: null };
}

export const withAsOf = (u: string, date: string) => `${splitAsOf(u).url}#as-of=${date}`;

/** The instant Keenable Time Machine reads at: the start of that day, UTC. */
export const asOfInstant = (date: string) => `${date}T00:00:00Z`;

/** A date the Time Machine can be asked for: YYYY-MM-DD, in the past. */
export function validAsOf(d: unknown): d is string {
  return typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && d < new Date().toISOString().slice(0, 10);
}
