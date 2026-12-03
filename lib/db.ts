import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

// CREEM holds the credit balance (Customer Credits API). SQLite only maps our user to the
// CREEM customer and credit account, and records unlocks and processed webhook events.
const SCHEMA = `
CREATE TABLE IF NOT EXISTS calls(id TEXT PRIMARY KEY, title TEXT, funder TEXT, url TEXT UNIQUE, deadline TEXT, amount_eur INTEGER, summary TEXT);
CREATE TABLE IF NOT EXISTS verdicts(id INTEGER PRIMARY KEY, call_id TEXT, company_url TEXT, json TEXT, created_at TEXT, UNIQUE(call_id, company_url));
CREATE TABLE IF NOT EXISTS winners(id INTEGER PRIMARY KEY, call_id TEXT, company TEXT, country TEXT, year INTEGER, amount_eur INTEGER, source_url TEXT);
CREATE TABLE IF NOT EXISTS creem_accounts(user_id TEXT PRIMARY KEY, creem_customer_id TEXT, creem_account_id TEXT);
CREATE TABLE IF NOT EXISTS unlocks(user_id TEXT, call_id TEXT, company_url TEXT, debit_txn_id TEXT, created_at TEXT, PRIMARY KEY(user_id, call_id, company_url));
CREATE TABLE IF NOT EXISTS webhook_events(id TEXT PRIMARY KEY, processed_at TEXT);
CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY, workspace_id TEXT, name TEXT, role TEXT, monthly_limit INTEGER, created_at TEXT);
CREATE TABLE IF NOT EXISTS member_usage(debit_txn_id TEXT PRIMARY KEY, workspace_id TEXT, member_id TEXT, call_id TEXT, company_url TEXT, created_at TEXT, refunded INTEGER DEFAULT 0);
-- Track B: local labels for CREEM credit transactions (CREEM entries carry no reference), one grant per checkout, refunds per unlock attempt.
CREATE TABLE IF NOT EXISTS credit_log(txn_id TEXT PRIMARY KEY, user_id TEXT, kind TEXT, amount INTEGER, reference TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS grants(checkout_id TEXT PRIMARY KEY, user_id TEXT, pack TEXT, credits INTEGER, created_at TEXT);
CREATE TABLE IF NOT EXISTS refunds(debit_txn_id TEXT PRIMARY KEY, user_id TEXT, call_id TEXT, company_url TEXT, refund_txn_id TEXT, reason TEXT, created_at TEXT);
-- A pack refunded or charged back at CREEM: the unspent credits taken back, once per refund or dispute id.
-- Offline demo ledger (CREEM_OFFLINE=1, lib/credits/offline.ts): CREEM's credits endpoints answered locally.
CREATE TABLE IF NOT EXISTS offline_txns(id TEXT PRIMARY KEY, account TEXT, side TEXT, amount INTEGER, idem_key TEXT, body TEXT, reversal_of TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS takebacks(refund_id TEXT PRIMARY KEY, checkout_id TEXT, user_id TEXT, credits INTEGER, created_at TEXT);
CREATE TABLE IF NOT EXISTS agent_grants(grant_id TEXT PRIMARY KEY, user_id TEXT, key_hash TEXT UNIQUE, key_hint TEXT, test INTEGER, revoked_at TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS grant_answers(operation_id TEXT PRIMARY KEY, grant_id TEXT, action TEXT, answer TEXT, created_at TEXT);
`;

let db: Database.Database | null = null;

/** Opens the SQLite database once per process and makes sure the schema exists. DB_PATH defaults to data/app.db. */
export function getDb(): Database.Database {
  if (db) return db;
  const file = process.env.DB_PATH || "data/app.db";
  if (file !== ":memory:") fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.exec(SCHEMA);
  return db;
}

/** Tests only: drop the open handle so the next getDb() starts from a fresh database. */
export function resetDbForTests(): void {
  db?.close();
  db = null;
}
