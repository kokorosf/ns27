import { getDb } from "@/lib/db";
import type { MemberRole, UsageRow, WorkspaceMember } from "@/lib/types";

// Workspace, lean version: the agency's credits stay one CREEM credit account (the workspace id is the CREEM user id),
// members are named people with optional monthly limits, and every paid verdict is logged against the member who
// opened it. There is no login: the screen picks who you act as (cookie), which is fine for the demo and says so.

export const MEMBER_COOKIE = "gv_member";

const SEED: { suffix: string; name: string; role: MemberRole; limit: number | null }[] = [
  { suffix: "manager", name: "Agency manager", role: "manager", limit: null },
  { suffix: "anna", name: "Anna (consultant)", role: "consultant", limit: 10 },
  { suffix: "mikko", name: "Mikko (consultant)", role: "consultant", limit: 5 },
  { suffix: "agent", name: "AI agent (MCP)", role: "agent", limit: 3 },
];

/** Creates the demo members the first time a workspace is used. */
export function ensureWorkspace(workspaceId: string): void {
  const db = getDb();
  const n = (db.prepare("SELECT COUNT(*) AS n FROM members WHERE workspace_id = ?").get(workspaceId) as { n: number }).n;
  if (n > 0) return;
  const ins = db.prepare("INSERT OR IGNORE INTO members(id, workspace_id, name, role, monthly_limit, created_at) VALUES (?, ?, ?, ?, ?, ?)");
  const now = new Date().toISOString();
  db.transaction(() => {
    for (const m of SEED) ins.run(`${workspaceId}:${m.suffix}`, workspaceId, m.name, m.role, m.limit, now);
  })();
}

export const managerId = (workspaceId: string) => `${workspaceId}:manager`;
export const agentId = (workspaceId: string) => `${workspaceId}:agent`;

function monthStart(now = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

export function usedThisMonth(memberId: string): number {
  const r = getDb()
    .prepare("SELECT COUNT(*) AS n FROM member_usage WHERE member_id = ? AND refunded = 0 AND created_at >= ?")
    .get(memberId, monthStart()) as { n: number };
  return r.n;
}

interface MemberRow { id: string; name: string; role: MemberRole; monthly_limit: number | null }

export function getMember(workspaceId: string, memberId: string | null | undefined): WorkspaceMember | null {
  ensureWorkspace(workspaceId);
  const row = getDb()
    .prepare("SELECT id, name, role, monthly_limit FROM members WHERE workspace_id = ? AND id = ?")
    .get(workspaceId, memberId ?? managerId(workspaceId)) as MemberRow | undefined;
  return row ? toMember(row) : null;
}

function toMember(r: MemberRow): WorkspaceMember {
  return { id: r.id, name: r.name, role: r.role, monthlyLimit: r.monthly_limit, usedThisMonth: usedThisMonth(r.id) };
}

export function listMembers(workspaceId: string): WorkspaceMember[] {
  ensureWorkspace(workspaceId);
  const rows = getDb()
    .prepare("SELECT id, name, role, monthly_limit FROM members WHERE workspace_id = ? ORDER BY CASE role WHEN 'manager' THEN 0 WHEN 'consultant' THEN 1 ELSE 2 END, created_at, name")
    .all(workspaceId) as MemberRow[];
  return rows.map(toMember);
}

export function addMember(workspaceId: string, name: string, monthlyLimit: number | null, role: MemberRole = "consultant"): WorkspaceMember {
  ensureWorkspace(workspaceId);
  const clean = name.trim().slice(0, 60);
  if (!clean) throw new Error("A name is required");
  const id = `${workspaceId}:${clean.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "member"}-${Date.now().toString(36)}`;
  getDb()
    .prepare("INSERT INTO members(id, workspace_id, name, role, monthly_limit, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(id, workspaceId, clean, role, normaliseLimit(monthlyLimit), new Date().toISOString());
  return getMember(workspaceId, id)!;
}

export function setLimit(workspaceId: string, memberId: string, monthlyLimit: number | null): WorkspaceMember {
  const r = getDb().prepare("UPDATE members SET monthly_limit = ? WHERE workspace_id = ? AND id = ?").run(normaliseLimit(monthlyLimit), workspaceId, memberId);
  if (r.changes === 0) throw new Error("No such member");
  return getMember(workspaceId, memberId)!;
}

function normaliseLimit(limit: number | null): number | null {
  if (limit === null || limit === undefined || Number.isNaN(Number(limit))) return null;
  return Math.max(0, Math.floor(Number(limit)));
}

/** Whether this member may open one more paid verdict this month. */
export function checkLimit(workspaceId: string, memberId: string): { ok: boolean; used: number; limit: number | null; name: string } {
  const m = getMember(workspaceId, memberId);
  if (!m) return { ok: true, used: 0, limit: null, name: "unknown" };
  return { ok: m.monthlyLimit === null || m.usedThisMonth < m.monthlyLimit, used: m.usedThisMonth, limit: m.monthlyLimit, name: m.name };
}

export function recordUsage(workspaceId: string, memberId: string, debitTxnId: string, callId: string, companyUrl: string): void {
  ensureWorkspace(workspaceId);
  getDb()
    .prepare("INSERT OR IGNORE INTO member_usage(debit_txn_id, workspace_id, member_id, call_id, company_url, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(debitTxnId, workspaceId, memberId, callId, companyUrl, new Date().toISOString());
}

export function markRefunded(debitTxnId: string): void {
  getDb().prepare("UPDATE member_usage SET refunded = 1 WHERE debit_txn_id = ?").run(debitTxnId);
}

export function usageLog(workspaceId: string, limit = 50): UsageRow[] {
  const rows = getDb()
    .prepare(
      `SELECT u.member_id, m.name AS member_name, u.call_id, c.title AS call_title, u.company_url, u.created_at, u.refunded
       FROM member_usage u LEFT JOIN members m ON m.id = u.member_id LEFT JOIN calls c ON c.id = u.call_id
       WHERE u.workspace_id = ? ORDER BY u.created_at DESC LIMIT ?`,
    )
    .all(workspaceId, limit) as Array<{
    member_id: string;
    member_name: string | null;
    call_id: string;
    call_title: string | null;
    company_url: string;
    created_at: string;
    refunded: number;
  }>;
  return rows.map((r) => ({
    memberId: r.member_id,
    memberName: r.member_name ?? r.member_id,
    callId: r.call_id,
    callTitle: r.call_title,
    companyUrl: r.company_url,
    at: r.created_at,
    refunded: r.refunded === 1,
  }));
}

/** The member id from the request's cookie, if it belongs to this workspace; otherwise the manager. */
export function memberFromRequest(req: Request, workspaceId: string): string {
  const cookie = req.headers.get("cookie") ?? "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${MEMBER_COOKIE}=([^;]+)`));
  const id = m ? decodeURIComponent(m[1]) : null;
  return id && getMember(workspaceId, id) ? id : managerId(workspaceId);
}

/** Only the workspace manager may change limits, add consultants or buy credits. */
export function isManager(req: Request, workspaceId: string): boolean {
  return getMember(workspaceId, memberFromRequest(req, workspaceId))?.role === "manager";
}

export const MANAGER_ONLY = "Only the workspace manager can do this. Switch 'Acting as' to the manager.";
