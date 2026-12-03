import { getDb } from "@/lib/db";
import type { CallSummary, ScanHistoryRow, ScanResponse } from "@/lib/types";

// Every website a workspace checked, with the free list of calls, so the team can reopen it without a new scan.
// A stored list older than a day is re-checked when opened, and the response says which calls are new and which
// went away. Calls whose deadline passed (and that don't recur) drop out when the list is read.

const STALE_MS = 24 * 3600_000;

function ensure(): void {
  getDb().exec(
    "CREATE TABLE IF NOT EXISTS scans(workspace_id TEXT, url_key TEXT, json TEXT, scanned_at TEXT, PRIMARY KEY(workspace_id, url_key))",
  );
}

/** The same website however it was typed: no protocol, no www, no trailing slash. */
export function urlKey(u: string): string {
  try {
    const x = new URL(u);
    return `${x.hostname.replace(/^www\./, "")}${x.pathname.replace(/\/+$/, "")}`.toLowerCase();
  } catch {
    return u.trim().toLowerCase();
  }
}

const today = () => new Date().toISOString().slice(0, 10);
const closed = (c: CallSummary) => Boolean(c.deadline && c.deadline < today() && !c.recurring);

/** Save a fresh scan and say what changed since the previous one of the same website. */
export function recordScan(workspaceId: string, scan: ScanResponse): ScanResponse {
  ensure();
  const db = getDb();
  const key = urlKey(scan.company.url);
  const prevRow = db.prepare("SELECT json, scanned_at FROM scans WHERE workspace_id = ? AND url_key = ?").get(workspaceId, key) as
    | { json: string; scanned_at: string }
    | undefined;
  const scannedAt = new Date().toISOString();
  const plain: ScanResponse = { company: scan.company, calls: scan.calls, checked: scan.checked, excluded: scan.excluded };
  db.prepare("INSERT OR REPLACE INTO scans(workspace_id, url_key, json, scanned_at) VALUES (?, ?, ?, ?)").run(
    workspaceId,
    key,
    JSON.stringify(plain),
    scannedAt,
  );
  let sinceLastCheck: ScanResponse["sinceLastCheck"] = null;
  if (prevRow) {
    const prev = JSON.parse(prevRow.json) as ScanResponse;
    const was = new Set(prev.calls.map((c) => c.url));
    const now = new Set(scan.calls.map((c) => c.url));
    sinceLastCheck = {
      since: prevRow.scanned_at,
      added: scan.calls.filter((c) => !was.has(c.url)).map((c) => c.title),
      removed: prev.calls.filter((c) => !now.has(c.url)).map((c) => c.title),
    };
  }
  return { ...plain, scannedAt, stale: false, sinceLastCheck };
}

/** A stored scan, without the calls that have closed since. */
export function storedScan(workspaceId: string, url: string): ScanResponse | null {
  ensure();
  const row = getDb().prepare("SELECT json, scanned_at FROM scans WHERE workspace_id = ? AND url_key = ?").get(workspaceId, urlKey(url)) as
    | { json: string; scanned_at: string }
    | undefined;
  if (!row) return null;
  const scan = JSON.parse(row.json) as ScanResponse;
  const gone = scan.calls.filter(closed);
  return {
    ...scan,
    calls: scan.calls.filter((c) => !closed(c)),
    scannedAt: row.scanned_at,
    stale: Date.now() - Date.parse(row.scanned_at) > STALE_MS,
    sinceLastCheck: gone.length ? { since: row.scanned_at, added: [], removed: gone.map((c) => `${c.title} (closed)`) } : null,
  };
}

export function listScans(workspaceId: string, limit = 30): ScanHistoryRow[] {
  ensure();
  const rows = getDb()
    .prepare("SELECT json, scanned_at FROM scans WHERE workspace_id = ? ORDER BY scanned_at DESC LIMIT ?")
    .all(workspaceId, limit) as { json: string; scanned_at: string }[];
  return rows.map((r) => {
    const s = JSON.parse(r.json) as ScanResponse;
    return {
      url: s.company.url,
      name: s.company.name,
      country: s.company.country,
      calls: s.calls.filter((c) => !closed(c)).length,
      scannedAt: r.scanned_at,
      stale: Date.now() - Date.parse(r.scanned_at) > STALE_MS,
    };
  });
}
