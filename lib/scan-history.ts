import { getDb } from "@/lib/db";
import { splitAsOf } from "@/lib/as-of";
import { projectId } from "@/lib/project-id";
import type { CallSummary, ScanHistoryRow, ScanResponse } from "@/lib/types";

// The companies a workspace added, each with its free list of calls, so the team can reopen one without a new scan.
// A list older than a day is re-checked when opened, and the response says which calls are new and which went away.
// Calls whose deadline passed (and that don't recur) drop out when the list is read.

const STALE_MS = 24 * 3600_000;

let ready = false;

function ensure(): void {
  if (ready) return;
  const db = getDb();
  db.exec("CREATE TABLE IF NOT EXISTS projects(workspace_id TEXT, id TEXT, json TEXT, scanned_at TEXT, PRIMARY KEY(workspace_id, id))");
  // Websites checked with the first version of this list (table "scans") join the project list once.
  const old = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'scans'").get();
  if (old) {
    const ins = db.prepare("INSERT OR IGNORE INTO projects(workspace_id, id, json, scanned_at) VALUES (?, ?, ?, ?)");
    for (const r of db.prepare("SELECT workspace_id, json, scanned_at FROM scans").all() as { workspace_id: string; json: string; scanned_at: string }[]) {
      try {
        ins.run(r.workspace_id, projectId((JSON.parse(r.json) as ScanResponse).company.url), r.json, r.scanned_at);
      } catch {
        // a row that doesn't parse stays behind
      }
    }
    db.exec("DROP TABLE scans");
  }
  ready = true;
}

const today = () => new Date().toISOString().slice(0, 10);
/** Closed by then: today for a live list, the chosen day for a Time Machine run (whose list never goes stale). */
const closedBy = (day: string) => (c: CallSummary) => Boolean(c.deadline && c.deadline < day && !c.recurring);
const asOfOf = (s: ScanResponse) => s.asOf ?? splitAsOf(s.company.url).asOf;

/** Save a fresh scan as the company's project and say what changed since the previous check. */
export function recordScan(workspaceId: string, scan: ScanResponse): ScanResponse {
  ensure();
  const db = getDb();
  const id = projectId(scan.company.url);
  const prevRow = db.prepare("SELECT json, scanned_at FROM projects WHERE workspace_id = ? AND id = ?").get(workspaceId, id) as
    | { json: string; scanned_at: string }
    | undefined;
  const scannedAt = new Date().toISOString();
  const plain: ScanResponse = {
    company: scan.company,
    calls: scan.calls,
    checked: scan.checked,
    excluded: scan.excluded,
    ...(scan.asOf ? { asOf: scan.asOf } : {}),
    ...(scan.asOfNote ? { asOfNote: scan.asOfNote } : {}),
  };
  db.prepare("INSERT OR REPLACE INTO projects(workspace_id, id, json, scanned_at) VALUES (?, ?, ?, ?)").run(
    workspaceId,
    id,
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
  return { ...plain, projectId: id, scannedAt, stale: false, sinceLastCheck };
}

/** One project's stored list, without the calls that have closed since. */
export function getProject(workspaceId: string, id: string): ScanResponse | null {
  ensure();
  const row = getDb().prepare("SELECT json, scanned_at FROM projects WHERE workspace_id = ? AND id = ?").get(workspaceId, id) as
    | { json: string; scanned_at: string }
    | undefined;
  if (!row) return null;
  const scan = JSON.parse(row.json) as ScanResponse;
  const asOf = asOfOf(scan);
  const closed = closedBy(asOf ?? today());
  const gone = scan.calls.filter(closed);
  return {
    ...scan,
    calls: scan.calls.filter((c) => !closed(c)),
    projectId: id,
    scannedAt: row.scanned_at,
    stale: !asOf && Date.now() - Date.parse(row.scanned_at) > STALE_MS,
    sinceLastCheck: gone.length ? { since: row.scanned_at, added: [], removed: gone.map((c) => `${c.title} (closed)`) } : null,
  };
}

export function listProjects(workspaceId: string, limit = 100): ScanHistoryRow[] {
  ensure();
  const rows = getDb()
    .prepare("SELECT id, json, scanned_at FROM projects WHERE workspace_id = ? ORDER BY scanned_at DESC LIMIT ?")
    .all(workspaceId, limit) as { id: string; json: string; scanned_at: string }[];
  return rows.map((r) => {
    const s = JSON.parse(r.json) as ScanResponse;
    const asOf = asOfOf(s);
    const closed = closedBy(asOf ?? today());
    return {
      id: r.id,
      url: s.company.url,
      name: s.company.name,
      country: s.company.country,
      sector: s.company.sector,
      calls: s.calls.filter((c) => !closed(c)).length,
      scannedAt: r.scanned_at,
      stale: !asOf && Date.now() - Date.parse(r.scanned_at) > STALE_MS,
      asOf,
    };
  });
}
