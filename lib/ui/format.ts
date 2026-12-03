// Display helpers shared by the Track C screens.

/** €2.5M stays €2.5M (one decimal in compact form): rounding a grant ceiling up would overstate it. */
export const eur = (n: number) =>
  new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: Math.abs(n) >= 1e6 ? 1 : 0,
    roundingMode: "trunc",
    notation: Math.abs(n) >= 1e6 ? "compact" : "standard",
  }).format(n);

/** "2027-01-20" → "20 Jan 2027"; "2027-06" → "June 2027". */
export function fmtDate(d: string): string {
  if (/^\d{4}-\d{2}$/.test(d)) {
    return new Date(`${d}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  }
  const date = new Date(d.length === 10 ? `${d}T00:00:00Z` : d);
  if (Number.isNaN(date.getTime())) return d;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function fmtDateTime(d: string): string {
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return d;
  return date.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** Whole days from today (UTC) to a YYYY-MM-DD date; negative once it has passed. */
export function daysUntil(d: string): number | null {
  const t = new Date(`${d}T00:00:00Z`).getTime();
  if (Number.isNaN(t)) return null;
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((t - today) / 86_400_000);
}

export const pct = (x: number) => `${Math.round(x * 100)}%`;
export const pct1 = (x: number) => `${(x * 100).toFixed(1)}%`;
