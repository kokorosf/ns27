import { getDb } from "@/lib/db";
import type { CreditEntry } from "@/lib/types";
import { creemOffline, offlineCreem } from "./offline";

// Thin wrapper over CREEM's Customer Credits API. CREEM holds the balance; SQLite only maps
// our user to the CREEM customer + credit account and labels each transaction for the usage page.
// Docs: https://docs.creem.io/features/customer-credits/introduction.md (checked against the test API, 3 Dec).

export class InsufficientCredits extends Error {
  constructor() {
    super("insufficient_credits");
  }
}

export class CreemError extends Error {
  constructor(public status: number, public code: string | null, message: string) {
    super(message);
  }
}


function base(): string {
  return process.env.CREEM_API_BASE || "https://test-api.creem.io";
}

/** Calls CREEM with the API key. Throws CreemError with CREEM's error code on any non-2xx answer. */
export async function creemFetch<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  if (creemOffline()) {
    // Offline demo ledger: same paths, shapes and errors, answered from SQLite (lib/credits/offline.ts).
    const r = offlineCreem(init.method ?? "GET", path, init.body);
    if (r.status >= 400) throw new CreemError(r.status, r.code ?? null, r.message ?? `offline ${r.status} on ${path}`);
    return r.json as T;
  }
  const key = process.env.CREEM_API_KEY;
  if (!key) throw new CreemError(500, "missing_key", "CREEM_API_KEY is not set");
  const res = await fetch(`${base()}${path}`, {
    method: init.method ?? "GET",
    headers: { "x-api-key": key, ...(init.body !== undefined ? { "content-type": "application/json" } : {}) },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const code = json?.error?.code ?? null;
    throw new CreemError(res.status, code, json?.error?.message ?? `CREEM ${res.status} on ${path}`);
  }
  return json as T;
}

function accountRow(userId: string): { creem_customer_id: string; creem_account_id: string } | undefined {
  return getDb().prepare("SELECT creem_customer_id, creem_account_id FROM creem_accounts WHERE user_id = ?").get(userId) as
    | { creem_customer_id: string; creem_account_id: string }
    | undefined;
}

/** The user's CREEM credit account id, or null if none exists yet. Never calls CREEM. */
export function accountId(userId: string): string | null {
  const real = accountRow(userId)?.creem_account_id ?? null;
  if (real) return real;
  // Offline demo ledger: a local wallet for a user with no CREEM account yet. Never stored as a CREEM account, so
  // going back online can't leave the user pointing at an account CREEM doesn't have.
  return creemOffline() ? `cca_off_${userId}` : null;
}

/**
 * Creates the CREEM customer and credit account for this user once, and stores both ids.
 * The customer is ours (one per user), so purchases are credited by our userId, not by the buyer's checkout email.
 */
export async function ensureAccount(userId: string): Promise<string> {
  const existing = accountId(userId);
  if (existing) return existing;
  const email = `${userId}@grant-verdict.example.com`;
  let customerId: string;
  try {
    const c = await creemFetch<{ id: string }>("/v1/customers", { method: "POST", body: { email, name: `Grant Verdict user ${userId}` } });
    customerId = c.id;
  } catch (err) {
    // A customer is unique per store + email: reuse it if it already exists.
    const found = await creemFetch<{ items: { id: string; email: string }[] }>(
      `/v1/customers/list?page_number=1&page_size=50`,
    ).catch(() => ({ items: [] }));
    const match = found.items.find((c) => c.email === email);
    if (!match) throw err;
    customerId = match.id;
  }
  let accId: string;
  try {
    const a = await creemFetch<{ id: string }>("/v1/customer-credits/accounts", {
      method: "POST",
      body: { customer_id: customerId, name: "Verdict checks", unit_label: "checks" },
    });
    accId = a.id;
  } catch (err) {
    // The account name is unique per customer: reuse the existing account.
    type AccountList = { data?: { id: string; name: string }[]; items?: { id: string; name: string }[] };
    const list: AccountList = await creemFetch<AccountList>(
      `/v1/customer-credits/accounts?customer_id=${encodeURIComponent(customerId)}`,
    ).catch(() => ({ data: [] }));
    const rows = list.data ?? list.items ?? [];
    const match = rows.find((a) => a.name === "Verdict checks") ?? rows[0];
    if (!match) throw err;
    accId = match.id;
  }
  getDb()
    .prepare("INSERT OR REPLACE INTO creem_accounts(user_id, creem_customer_id, creem_account_id) VALUES (?, ?, ?)")
    .run(userId, customerId, accId);
  return accId;
}

/** Current balance in credits. 0 when the user has no CREEM account yet. */
export async function balance(userId: string): Promise<number> {
  const acc = accountId(userId);
  if (!acc) return 0;
  const b = await creemFetch<{ balance: string }>(`/v1/customer-credits/accounts/${acc}/balance`);
  return Number(b.balance);
}

function log(txnId: string, userId: string, kind: CreditEntry["kind"], amount: number, reference: string) {
  getDb()
    .prepare("INSERT OR IGNORE INTO credit_log(txn_id, user_id, kind, amount, reference, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(txnId, userId, kind, amount, reference, new Date().toISOString());
}

/** Adds credits. Idempotent in CREEM: the same idemKey + same body is applied once. */
export async function grant(userId: string, credits: number, idemKey: string, reference: string): Promise<{ txnId: string }> {
  const acc = await ensureAccount(userId);
  const t = await creemFetch<{ id: string }>(`/v1/customer-credits/accounts/${acc}/credit`, {
    method: "POST",
    body: { amount: String(credits), reference, idempotency_key: idemKey },
  });
  log(t.id, userId, "grant", credits, reference);
  return { txnId: t.id };
}

/** Takes one credit. Throws InsufficientCredits when the balance is too low or there is no account. */
export async function debit(userId: string, idemKey: string, reference: string): Promise<{ txnId: string }> {
  const acc = accountId(userId);
  if (!acc) throw new InsufficientCredits();
  try {
    const t = await creemFetch<{ id: string }>(`/v1/customer-credits/accounts/${acc}/debit`, {
      method: "POST",
      body: { amount: "1", reference, idempotency_key: idemKey },
    });
    log(t.id, userId, "debit", 1, reference);
    return { txnId: t.id };
  } catch (err) {
    if (err instanceof CreemError && err.code === "insufficient_balance") throw new InsufficientCredits();
    throw err;
  }
}

/** Reverses a debit (refund). Idempotent in CREEM. */
export async function refund(userId: string, debitTxnId: string, reference: string): Promise<{ txnId: string }> {
  const acc = accountId(userId);
  if (!acc) throw new CreemError(500, "no_account", "refund without a credit account");
  const t = await creemFetch<{ id: string }>(`/v1/customer-credits/accounts/${acc}/reverse`, {
    method: "POST",
    body: { transaction_id: debitTxnId },
  });
  log(t.id, userId, "refund", 1, reference);
  return { txnId: t.id };
}

/** Takes `amount` credits back, for a pack that was refunded or charged back at CREEM. Idempotent in CREEM. */
export async function takeBack(userId: string, amount: number, idemKey: string, reference: string): Promise<{ txnId: string }> {
  const acc = accountId(userId);
  if (!acc) throw new CreemError(500, "no_account", "take back without a credit account");
  const t = await creemFetch<{ id: string }>(`/v1/customer-credits/accounts/${acc}/debit`, {
    method: "POST",
    body: { amount: String(amount), reference, idempotency_key: idemKey },
  });
  log(t.id, userId, "clawback", amount, reference);
  return { txnId: t.id };
}

/** History for the usage page: CREEM's entries, labelled with our local log. Newest first. */
export async function entries(userId: string, limit = 50): Promise<CreditEntry[]> {
  const acc = accountId(userId);
  if (!acc) return [];
  const res = await creemFetch<{ data: { id: string; transaction_id: string; side: "credit" | "debit"; amount: string; created_at: string }[] }>(
    `/v1/customer-credits/accounts/${acc}/entries?limit=${limit}`,
  );
  const labels = getDb().prepare("SELECT kind, reference FROM credit_log WHERE txn_id = ?");
  return (res.data ?? [])
    .map((e) => {
      const l = labels.get(e.transaction_id) as { kind: CreditEntry["kind"]; reference: string } | undefined;
      return {
        id: e.id,
        transactionId: e.transaction_id,
        kind: l?.kind ?? (e.side === "debit" ? "debit" : "credit"),
        side: e.side,
        amount: Number(e.amount),
        reference: l?.reference ?? null,
        createdAt: e.created_at,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
