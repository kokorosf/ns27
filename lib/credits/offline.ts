import crypto from "node:crypto";
import { getDb } from "@/lib/db";

// Offline demo ledger (rule 8: the demo survives bad wifi or a failed API). With CREEM_OFFLINE=1, creemFetch answers
// CREEM's Customer Credits endpoints from SQLite instead of the network, with the same shapes, idempotency and errors
// (recorded in the B1 spike), so the paywall code runs unchanged. It is a separate wallet: each account starts with
// OFFLINE_START_CREDITS (default 10) and nothing is synced to CREEM. Buying credits needs CREEM, so checkouts, the
// customer portal and refunds of payments answer 503 while it is on. Switched on by hand only, never as a silent fallback:
// two ledgers mixed would give wrong balances.

export function creemOffline(): boolean {
  return process.env.CREEM_OFFLINE === "1";
}

export interface OfflineAnswer {
  status: number;
  json?: unknown;
  code?: string;
  message?: string;
}

type Txn = { id: string; account: string; side: "credit" | "debit"; amount: number; idem_key: string | null; body: string | null; reversal_of: string | null; created_at: string };

const db = getDb; // table offline_txns: see lib/db.ts

const newId = (prefix: string) => `${prefix}_off_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
const ok = (json: unknown, status = 200): OfflineAnswer => ({ status, json });
const fail = (status: number, code: string, message = code): OfflineAnswer => ({ status, code, message });
const txnRes = (t: Txn) => ({ id: t.id, reversal_of: t.reversal_of });

function insert(t: Omit<Txn, "created_at">): Txn {
  const row = { ...t, created_at: new Date().toISOString() };
  db()
    .prepare("INSERT INTO offline_txns(id, account, side, amount, idem_key, body, reversal_of, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run(row.id, row.account, row.side, row.amount, row.idem_key, row.body, row.reversal_of, row.created_at);
  return row;
}

/** Every account starts with the demo credits, once, the first time it is used offline (accounts made online too). */
function seed(account: string): void {
  if (db().prepare("SELECT 1 FROM offline_txns WHERE account = ? LIMIT 1").get(account)) return;
  const credits = Math.max(0, Number(process.env.OFFLINE_START_CREDITS ?? 10) || 0);
  const t = insert({ id: newId("cct"), account, side: "credit", amount: credits, idem_key: "offline-seed", body: null, reversal_of: null });
  db()
    .prepare("INSERT OR IGNORE INTO credit_log(txn_id, user_id, kind, amount, reference, created_at) VALUES (?, NULL, 'credit', ?, ?, ?)")
    .run(t.id, credits, "offline demo credits", t.created_at);
}

function bal(account: string): number {
  const r = db()
    .prepare("SELECT COALESCE(SUM(CASE side WHEN 'credit' THEN amount ELSE -amount END), 0) AS b FROM offline_txns WHERE account = ?")
    .get(account) as { b: number };
  return r.b;
}

/** One CREEM credits request, answered from SQLite. Paths and bodies as lib/credits/ledger.ts sends them; anything else → 503. */
export function offlineCreem(method: string, fullPath: string, body: unknown): OfflineAnswer {
  const url = new URL(fullPath, "http://offline");
  const path = url.pathname;
  const b = (body ?? {}) as Record<string, string | undefined>;
  const d = db();

  // Accounts are never created offline: ledger.accountId() gives a user without one a local wallet id.
  const m = path.match(/^\/v1\/customer-credits\/accounts\/([^/]+)\/(credit|debit|reverse|balance|entries)$/);
  if (m) {
    const [, account, op] = m;
    seed(account);
    if (op === "balance") return ok({ balance: String(bal(account)) });
    if (op === "entries") {
      const limit = Number(url.searchParams.get("limit") ?? 50);
      const rows = d.prepare("SELECT * FROM offline_txns WHERE account = ? ORDER BY created_at DESC LIMIT ?").all(account, limit) as Txn[];
      return ok({ object: "list", data: rows.map((t) => ({ id: `cce_${t.id}`, transaction_id: t.id, side: t.side, amount: String(t.amount), created_at: t.created_at })) });
    }
    if (op === "reverse") {
      const prev = d.prepare("SELECT * FROM offline_txns WHERE reversal_of = ?").get(b.transaction_id) as Txn | undefined;
      if (prev) return ok(txnRes(prev), 201);
      const orig = d.prepare("SELECT * FROM offline_txns WHERE id = ? AND account = ?").get(b.transaction_id, account) as Txn | undefined;
      if (!orig) return fail(404, "not_found", "transaction not found in the offline ledger");
      const side = orig.side === "debit" ? "credit" : "debit";
      return ok(txnRes(insert({ id: newId("cct"), account, side, amount: orig.amount, idem_key: null, body: null, reversal_of: orig.id })), 201);
    }
    // credit / debit, idempotent like CREEM: same key + same body → the same transaction; same key, other body → 409.
    const raw = JSON.stringify(body ?? {});
    const key = b.idempotency_key ?? null;
    if (key) {
      const seen = d.prepare("SELECT * FROM offline_txns WHERE account = ? AND idem_key = ?").get(account, key) as Txn | undefined;
      if (seen) return seen.body === raw ? ok(txnRes(seen), 201) : fail(409, "idempotency_conflict");
    }
    const amount = Number(b.amount);
    if (!Number.isInteger(amount) || amount <= 0) return fail(400, "invalid_amount");
    if (op === "debit" && bal(account) < amount) return fail(422, "insufficient_balance");
    return ok(txnRes(insert({ id: newId("cct"), account, side: op as "credit" | "debit", amount, idem_key: key, body: raw, reversal_of: null })), 201);
  }

  return fail(503, "offline", "CREEM is switched off on this server (offline demo, CREEM_OFFLINE=1): buying credits needs the network");
}
