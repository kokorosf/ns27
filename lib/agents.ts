import crypto from "node:crypto";
import { getDb } from "@/lib/db";
import { balance, CreemError, grant, takeBack } from "@/lib/credits/ledger";
import { packForProduct } from "@/lib/creem";
import { DEMO_USER_ID, PACKS } from "@/lib/types";

// CREEM Agentic Marketplace, seller-issued keys (docs.creem.io/features/agentic-marketplace.md, checked 3 Dec).
// An AI agent buys a credit pack in the Creem Marketplace. CREEM sends marketplace.grant.requested to our webhook
// endpoint and we answer in the HTTP reply:
//   provision      a wallet of the agent's own (user mkt_<grantId>) with the pack's credits, and a key for our MCP server
//   top_up         the new order's credits on the same wallet
//   revoke         full refund or chargeback: the key stops working
//   revoke_credit  a top-up was refunded: that order's credits are taken back, as far as they are unspent
// Each operationId gets one answer, sent again unchanged when CREEM repeats the ask. The key is derived from the grant
// id with a server secret, so a repeated provision returns the same key, and only the key's hash is stored.
// Test asks (CREEM's listing review, object.test) are answered the same way but grant no credits.

export const AGENT_KEY_ENV = "GRANT_VERDICT_API_KEY";
const ANSWER_WITHIN_MS = 12_000; // CREEM waits 15 s for the reply; past that we answer pending and CREEM asks again

export interface GrantAsk {
  grantId: string;
  operationId: string;
  action: "provision" | "top_up" | "revoke" | "revoke_credit";
  productId?: string;
  order?: { id?: string; status?: string; amountMinor?: number; currency?: string; transactionId?: string } | null;
  test?: boolean;
  reason?: string | null;
}

export type GrantAnswer =
  | { status: "ready"; env?: Record<string, string>; key_hint?: string; account_ref?: string; entitlement?: Record<string, unknown> }
  | { status: "failed"; failure_reason: string }
  | { status: "pending" };

const now = () => new Date().toISOString();
const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

function keySecret(): string {
  const s = process.env.AGENT_KEY_SECRET || process.env.CREEM_WEBHOOK_SECRET;
  if (!s) throw new Error("AGENT_KEY_SECRET is not set");
  return s;
}

/** The agent's API key for a grant: the same grant always gets the same key, so the key itself is never stored. */
function keyFor(grantId: string): string {
  const mac = crypto.createHmac("sha256", keySecret()).update(`marketplace-agent-key:${grantId}`).digest("base64url");
  return `gv_${mac.slice(0, 40)}`;
}

/** The agent's own wallet (a CREEM credit account, like every user's). */
export const walletOf = (grantId: string) => `mkt_${grantId.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64)}`;

function creditsFor(ask: GrantAsk): number | null {
  const pack = packForProduct(ask.productId);
  return pack ? PACKS[pack].credits : null;
}

const orderKey = (prefix: string, ask: GrantAsk) => `${prefix}:${ask.order?.id ?? ask.operationId}`;
const notAPack: GrantAnswer = { status: "failed", failure_reason: "This product is not a Grant Verdict credit pack." };

async function decide(ask: GrantAsk): Promise<GrantAnswer> {
  const db = getDb();
  const test = ask.test === true;
  const row = db.prepare("SELECT user_id, revoked_at, test FROM agent_grants WHERE grant_id = ?").get(ask.grantId) as
    | { user_id: string; revoked_at: string | null; test: number }
    | undefined;
  const credits = creditsFor(ask);
  if (row?.test === 1 && !test && (ask.action === "provision" || ask.action === "top_up")) {
    return { status: "failed", failure_reason: "This is a test grant: it takes no paid orders." };
  }

  switch (ask.action) {
    case "provision": {
      if (row?.revoked_at) return { status: "failed", failure_reason: "This grant was revoked." };
      if (!test && credits == null) return notAPack;
      const userId = walletOf(ask.grantId);
      const key = keyFor(ask.grantId);
      db.prepare(
        "INSERT OR IGNORE INTO agent_grants(grant_id, user_id, key_hash, key_hint, test, revoked_at, created_at) VALUES (?, ?, ?, ?, ?, NULL, ?)",
      ).run(ask.grantId, userId, sha256(key), key.slice(-4), test ? 1 : 0, now());
      if (!test && credits) await grant(userId, credits, orderKey("mkt", ask), `marketplace:${ask.order?.id ?? ask.grantId}`);
      return { status: "ready", key_hint: key.slice(-4), account_ref: userId, entitlement: { credits: test ? 0 : credits, unit: "verdicts" } };
    }
    case "top_up": {
      if (!row) return { status: "failed", failure_reason: "Unknown grant." };
      if (row.revoked_at) return { status: "failed", failure_reason: "This grant was revoked." };
      if (test) return { status: "ready" };
      if (credits == null) return notAPack;
      await grant(row.user_id, credits, orderKey("mkt", ask), `marketplace:${ask.order?.id ?? ask.operationId}`);
      return { status: "ready" };
    }
    case "revoke": {
      // A revoke can arrive before its provision was stored: keep it as a revoked row, so a late provision is refused.
      db.prepare(
        "INSERT OR IGNORE INTO agent_grants(grant_id, user_id, key_hash, key_hint, test, revoked_at, created_at) VALUES (?, ?, ?, NULL, ?, ?, ?)",
      ).run(ask.grantId, walletOf(ask.grantId), `revoked:${ask.grantId}`, test ? 1 : 0, now(), now());
      db.prepare("UPDATE agent_grants SET revoked_at = ? WHERE grant_id = ? AND revoked_at IS NULL").run(now(), ask.grantId);
      return { status: "ready" };
    }
    case "revoke_credit": {
      if (!row || test || credits == null) return { status: "ready" };
      const take = Math.min(credits, await balance(row.user_id));
      if (take > 0) {
        try {
          await takeBack(row.user_id, take, orderKey("mkt-revoke", ask), `marketplace-refund:${ask.order?.id ?? ask.operationId}`);
        } catch (err) {
          if (!(err instanceof CreemError && err.status === 409)) throw err; // 409: taken back already, with another balance
        }
      }
      return { status: "ready" };
    }
    default:
      return { status: "failed", failure_reason: "Unknown action." };
  }
}

/** The answer to send, with the key added on a ready provision (it is never stored). */
function withKey(answer: GrantAnswer, ask: GrantAsk): GrantAnswer {
  return answer.status === "ready" && ask.action === "provision" ? { ...answer, env: { [AGENT_KEY_ENV]: keyFor(ask.grantId) } } : answer;
}

/** Answers one marketplace.grant.requested ask. The first final answer for an operationId is kept and sent again on repeats. */
export async function answerGrantAsk(ask: GrantAsk): Promise<GrantAnswer> {
  if (!ask?.grantId || !ask.operationId || !ask.action) return { status: "failed", failure_reason: "The ask has no grantId, operationId or action." };
  const db = getDb();
  const prev = db.prepare("SELECT answer, grant_id, action FROM grant_answers WHERE operation_id = ?").get(ask.operationId) as
    | { answer: string; grant_id: string; action: string }
    | undefined;
  if (prev) {
    if (prev.grant_id !== ask.grantId || prev.action !== ask.action) {
      return { status: "failed", failure_reason: "This operationId was already used for another ask." };
    }
    return withKey(JSON.parse(prev.answer) as GrantAnswer, ask);
  }

  const work = decide(ask).then(
    (answer) => {
      db.prepare("INSERT OR IGNORE INTO grant_answers(operation_id, grant_id, action, answer, created_at) VALUES (?, ?, ?, ?, ?)").run(
        ask.operationId,
        ask.grantId,
        ask.action,
        JSON.stringify(answer),
        now(),
      );
      return withKey(answer, ask);
    },
    (err): GrantAnswer => {
      console.error("marketplace ask failed", ask.action, ask.grantId, err instanceof Error ? err.message : err);
      return { status: "pending" }; // CREEM asks again in 30 s
    },
  );
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<GrantAnswer>((resolve) => {
    timer = setTimeout(() => resolve({ status: "pending" }), ANSWER_WITHIN_MS);
  });
  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}

/** The API key a request carries: x-api-key, or Authorization: Bearer. */
export function apiKeyOf(req: Request): string | null {
  return req.headers.get("x-api-key") ?? req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? null;
}

/** The wallet a live marketplace key spends, or null when the key is unknown or revoked. */
export function agentForKey(key: string | null): { userId: string; grantId: string; test: boolean } | null {
  if (!key?.startsWith("gv_")) return null;
  const row = getDb().prepare("SELECT grant_id, user_id, test FROM agent_grants WHERE key_hash = ? AND revoked_at IS NULL").get(sha256(key)) as
    | { grant_id: string; user_id: string; test: number }
    | undefined;
  return row ? { userId: row.user_id, grantId: row.grant_id, test: row.test === 1 } : null;
}

/**
 * Who is calling the MCP server. A marketplace key (gv_…) spends the agent's own wallet; any other caller is the demo
 * workspace's AI agent member, protected by AGENT_API_KEY when it is set. null: refuse the call.
 */
export function mcpCaller(req: Request): { userId: string; marketplace: boolean } | null {
  const given = apiKeyOf(req);
  if (given?.startsWith("gv_")) {
    const a = agentForKey(given);
    return a ? { userId: a.userId, marketplace: true } : null;
  }
  const key = process.env.AGENT_API_KEY;
  if (key && given !== key) return null;
  return { userId: DEMO_USER_ID, marketplace: false };
}

/** The marketplace "check" and "balance" calls: the key's wallet and balance, or a 401. */
export async function agentStatus(req: Request): Promise<Response> {
  const a = agentForKey(apiKeyOf(req));
  if (!a) return Response.json({ error: "Unknown or revoked key" }, { status: 401 });
  const b = await balance(a.userId).catch(() => null);
  return Response.json({ account_ref: a.userId, balance: b, unit: "verdicts", ...(a.test ? { test: true } : {}) });
}
