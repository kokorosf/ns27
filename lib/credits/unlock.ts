import { buildVerdict } from "@/lib/data";
import { isVerified } from "@/lib/data/score";
import { getDb } from "@/lib/db";
import { InsufficientCredits, balance, debit, refund } from "./ledger";
import { PublicError } from "@/lib/errors";
import { checkLimit, markRefunded, recordUsage } from "@/lib/workspace";
import type { Verdict, VerdictCheckResponse, VerdictResponse } from "@/lib/types";

// Paywalled verdict (Track B, B2), shared by the web route and agent access (MCP). Order: already unlocked → free; else debit one credit →
// build the verdict → refund if it isn't verified or anything fails → store the unlock.
// Paid fields only ever leave in the "unlocked" response.

const VERDICT_TIMEOUT_MS = Number(process.env.VERDICT_TIMEOUT_MS || 120_000);

export interface UnlockResult {
  httpStatus: number;
  body: VerdictResponse;
}

function json(body: VerdictResponse, status = 200): UnlockResult {
  return { httpStatus: status, body };
}

async function safeBalance(userId: string): Promise<number> {
  return balance(userId).catch(() => 0);
}

export function storedVerdict(userId: string, callId: string, companyUrl: string): Verdict | null {
  const db = getDb();
  const unlocked = db.prepare("SELECT 1 FROM unlocks WHERE user_id = ? AND call_id = ? AND company_url = ?").get(userId, callId, companyUrl);
  if (!unlocked) return null;
  const row = db.prepare("SELECT json FROM verdicts WHERE call_id = ? AND company_url = ?").get(callId, companyUrl) as { json: string } | undefined;
  return row ? (JSON.parse(row.json) as Verdict) : null;
}

/** How many times this unlock was refunded: part of the debit key, so a retry after a refund is charged again. */
function attempt(userId: string, callId: string, companyUrl: string): number {
  const r = getDb()
    .prepare("SELECT COUNT(*) AS n FROM refunds WHERE user_id = ? AND call_id = ? AND company_url = ?")
    .get(userId, callId, companyUrl) as { n: number };
  return r.n;
}

const REFUND_TRIES = 3;
const refundRetryMs = () => Number(process.env.REFUND_RETRY_MS ?? 400);
const PENDING = "The refund of your credit didn't go through yet; it is retried automatically.";

/** Reverses the debit at CREEM and marks the refund done. Throws if CREEM doesn't answer. */
async function reverseNow(userId: string, callId: string, debitTxnId: string): Promise<void> {
  const r = await refund(userId, debitTxnId, `refund:${callId}`);
  markRefunded(debitTxnId); // the member's usage this month no longer counts it
  getDb().prepare("UPDATE refunds SET refund_txn_id = ? WHERE debit_txn_id = ?").run(r.txnId, debitTxnId);
}

/**
 * Refunds an unlock's credit. The refund is recorded first (refund_txn_id NULL = pending), so a CREEM outage or a crash
 * can't lose it; CREEM's reverse is idempotent, so it is tried a few times now and later by retryPendingRefunds.
 * True when the credit is back.
 */
async function refundUnlock(userId: string, callId: string, companyUrl: string, debitTxnId: string, reason: string): Promise<boolean> {
  getDb()
    .prepare(
      "INSERT OR IGNORE INTO refunds(debit_txn_id, user_id, call_id, company_url, refund_txn_id, reason, created_at) VALUES (?, ?, ?, ?, NULL, ?, ?)",
    )
    .run(debitTxnId, userId, callId, companyUrl, reason, new Date().toISOString());
  for (let i = 0; i < REFUND_TRIES; i++) {
    try {
      await reverseNow(userId, callId, debitTxnId);
      return true;
    } catch {
      if (i < REFUND_TRIES - 1) await new Promise((r) => setTimeout(r, refundRetryMs() * (i + 1)));
    }
  }
  return false;
}

/** Refunds CREEM didn't confirm in time, tried again: on the next unlock and when the usage page loads. Returns how many went through. */
export async function retryPendingRefunds(userId: string): Promise<number> {
  const rows = getDb().prepare("SELECT debit_txn_id, call_id FROM refunds WHERE user_id = ? AND refund_txn_id IS NULL").all(userId) as {
    debit_txn_id: string;
    call_id: string;
  }[];
  let done = 0;
  for (const row of rows) {
    try {
      await reverseNow(userId, row.call_id, row.debit_txn_id);
      done++;
    } catch {
      // CREEM still down: next time
    }
  }
  return done;
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new PublicError(`The verdict took longer than ${ms / 1000} s`)), ms))]);
}

/** Read-only: the stored verdict if this user already paid for this call + company, else "locked". Never debits. */
export async function paidVerdict(
  userId: string,
  callId: string,
  rawCompanyUrl: string,
): Promise<{ httpStatus: number; body: VerdictCheckResponse }> {
  const companyUrl = typeof rawCompanyUrl === "string" ? rawCompanyUrl.trim() : "";
  const stored = companyUrl ? storedVerdict(userId, callId, companyUrl) : null;
  const bal = await safeBalance(userId);
  if (stored) return { httpStatus: 200, body: { status: "unlocked", verdict: stored, balance: bal } };
  return { httpStatus: 200, body: { status: "locked", balance: bal } };
}

/**
 * Debit one credit and return the verdict, or refund. One function for every caller, so the money rules can't drift:
 * already unlocked → free; no credits → 402; build fails → refund + 503; unverified → refund + "refunded".
 * A refund CREEM doesn't confirm is never reported as done: it stays pending and is retried (retryPendingRefunds).
 */
export async function unlockVerdict(userId: string, callId: string, rawCompanyUrl: string, memberId?: string): Promise<UnlockResult> {
  const companyUrl = typeof rawCompanyUrl === "string" ? rawCompanyUrl.trim() : "";
  if (!companyUrl) return json({ status: "error", reason: "companyUrl is required", balance: await safeBalance(userId) }, 400);
  await retryPendingRefunds(userId).catch(() => 0);

  // 1. Already paid for this call + company: return it again for free.
  const stored = storedVerdict(userId, callId, companyUrl);
  if (stored) return json({ status: "unlocked", verdict: stored, balance: await safeBalance(userId) });

  // 1b. Workspace: the member's monthly limit, checked before any money moves. (userId is the workspace's credit account.)
  if (memberId) {
    const lim = checkLimit(userId, memberId);
    if (!lim.ok) {
      return json(
        { status: "limit_reached", balance: await safeBalance(userId), member: lim.name, used: lim.used, limit: lim.limit ?? 0 },
        403,
      );
    }
  }

  // 2. Debit one credit. The key makes a double click one debit; the attempt number makes a retry after a refund a new charge.
  let debitTxnId: string;
  try {
    const d = await debit(userId, `unlock:${userId}:${callId}:${companyUrl}:${attempt(userId, callId, companyUrl)}`, `unlock:${callId}`);
    debitTxnId = d.txnId;
    if (memberId) recordUsage(userId, memberId, debitTxnId, callId, companyUrl);
  } catch (err) {
    if (err instanceof InsufficientCredits) return json({ status: "insufficient_credits", balance: await safeBalance(userId) }, 402);
    const reason = err instanceof Error ? err.message : "Payment service failed";
    return json({ status: "error", reason: `Could not take a credit: ${reason}`, balance: await safeBalance(userId) }, 503);
  }

  // 3. Build the verdict. Any failure refunds the credit.
  let verdict: Verdict;
  try {
    verdict = await withTimeout(buildVerdict(callId, companyUrl), VERDICT_TIMEOUT_MS);
  } catch (err) {
    // Show only messages written for users (PublicError); anything else may hold file paths or API details: log it.
    const detail = err instanceof Error ? err.message : "Verdict failed";
    if (!(err instanceof PublicError)) console.error("verdict build failed", callId, companyUrl, detail);
    const shown = err instanceof PublicError ? `${err.message.trim().replace(/[.\s]+$/, "")}.` : "We couldn't build this verdict right now.";
    const back = await refundUnlock(userId, callId, companyUrl, debitTxnId, detail);
    return json({ status: "error", reason: `${shown} ${back ? "Your credit was refunded." : PENDING}`, balance: await safeBalance(userId) }, 503);
  }

  // 4. Not verified (no rules, or a rule without a source): refund, no paid fields.
  if (!isVerified(verdict)) {
    const back = await refundUnlock(userId, callId, companyUrl, debitTxnId, "unverified");
    if (!back) return json({ status: "error", reason: `We couldn't verify this verdict against the funder's pages. ${PENDING}`, balance: await safeBalance(userId) }, 503);
    const reason = "We couldn't verify this verdict against the funder's pages, so your credit was refunded.";
    return json({ status: "refunded", reason, balance: await safeBalance(userId) });
  }

  // 5. Store and return.
  const db = getDb();
  db.prepare(
    `INSERT INTO verdicts(call_id, company_url, json, created_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(call_id, company_url) DO UPDATE SET json = excluded.json, created_at = excluded.created_at`,
  ).run(callId, companyUrl, JSON.stringify(verdict), verdict.createdAt);
  db.prepare("INSERT OR IGNORE INTO unlocks(user_id, call_id, company_url, debit_txn_id, created_at) VALUES (?, ?, ?, ?, ?)").run(
    userId,
    callId,
    companyUrl,
    debitTxnId,
    new Date().toISOString(),
  );
  return json({ status: "unlocked", verdict, balance: await safeBalance(userId) });
}
