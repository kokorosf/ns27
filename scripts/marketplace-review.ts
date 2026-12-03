import crypto from "node:crypto";

// Runs CREEM's Agentic Marketplace review test against a Grant Verdict server, as CREEM does before a listing goes
// live (docs.creem.io/features/agentic-marketplace.md, "Pass the review test"): a test provision, then the check call
// with the key it returned, a test top-up, then a test revoke, after which the key must be refused.
// The asks are signed with CREEM_WEBHOOK_SECRET, so use the target server's secret.
//   npx tsx --env-file=.env.local scripts/marketplace-review.ts http://localhost:3123
// --paid simulates a real purchase of the 10-credit pack instead (product CREEM_PRODUCT_P10): the agent's wallet gets
// 10 CREEM test-mode credits and its key stays live, for a demo. --print-key prints that key in full (default: masked).

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith("--")) ?? "http://localhost:3123").replace(/\/$/, "");
const paid = args.includes("--paid");
const printKey = args.includes("--print-key");
const run = crypto.randomUUID().slice(0, 8);
const grantId = `${paid ? "grt_demo" : "grt_review"}_${run}`;
let failed = false;

async function ask(action: string): Promise<{ status: number; body: Record<string, unknown> | null; ms: number }> {
  const secret = process.env.CREEM_WEBHOOK_SECRET!;
  const raw = JSON.stringify({
    id: `evt_${action}_${run}`,
    eventType: "marketplace.grant.requested",
    created_at: Date.now(),
    object: {
      storeId: "simulated",
      grantId,
      operationId: `op_${action}_${run}`,
      action,
      deadlineAt: action.startsWith("revoke") ? null : new Date(Date.now() + 10 * 60_000).toISOString(),
      listingId: "simulated",
      productId: process.env.CREEM_PRODUCT_P10,
      order: { id: `ord_${action}_${run}`, status: "paid", amountMinor: 4000, currency: "EUR" },
      ...(paid ? {} : { test: true, ...(action === "revoke" ? { reason: "test" } : {}) }),
    },
  });
  const t0 = Date.now();
  const res = await fetch(`${base}/api/webhooks/creem`, {
    method: "POST",
    headers: { "content-type": "application/json", "creem-signature": crypto.createHmac("sha256", secret).update(raw).digest("hex") },
    body: raw,
  });
  return { status: res.status, body: await res.json().catch(() => null), ms: Date.now() - t0 };
}

async function get(path: string, key: string): Promise<{ status: number; body: unknown }> {
  const res = await fetch(`${base}${path}`, { headers: { "x-api-key": key }, redirect: "manual" }); // CREEM doesn't follow redirects
  return { status: res.status, body: await res.json().catch(() => null) };
}

function step(ok: boolean, what: string) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${what}`);
  if (!ok) failed = true;
}

async function main() {
  if (!process.env.CREEM_WEBHOOK_SECRET) throw new Error("CREEM_WEBHOOK_SECRET is not set");
  console.log(`${paid ? "Simulated purchase" : "CREEM review test"} against ${base}, grant ${grantId}`);
  const p = await ask("provision");
  const key = (p.body?.env as Record<string, string> | undefined)?.GRANT_VERDICT_API_KEY;
  const shown = key ? (printKey ? key : `gv_…${key.slice(-4)}`) : "none";
  step(p.status === 200 && p.body?.status === "ready" && !!key, `provision: ${p.body?.status ?? p.status} in ${p.ms} ms, key ${shown}, ${JSON.stringify(p.body?.entitlement)}`);
  if (!key) return;
  const c = await get("/api/agent/me", key);
  step(c.status === 200, `check GET /api/agent/me with the key: ${c.status} ${JSON.stringify(c.body)}`);

  if (paid) {
    const b = await get("/api/agent/balance", key);
    step(b.status === 200, `balance GET /api/agent/balance: ${JSON.stringify(b.body)}`);
    const m = await fetch(`${base}/api/mcp`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "x-api-key": key },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_balance", arguments: {} } }),
    });
    const said = m.ok ? ((await m.json()).result?.content?.[0]?.text as string | undefined) : undefined;
    step(m.ok && !!said, `MCP get_balance with the key: ${m.status} ${said ?? ""}`);
    console.log(`\nConnect an agent with this key (its own wallet):\n  claude mcp add --transport http grant-verdict-agent ${base}/api/mcp --header "x-api-key: ${shown}"`);
    return;
  }
  const t = await ask("top_up");
  step(t.status === 200 && t.body?.status === "ready" && !t.body?.env, `top_up: ${t.body?.status ?? t.status}, no key in the answer`);
  const r = await ask("revoke");
  step(r.status === 200 && r.body?.status === "ready", `revoke: ${r.body?.status ?? r.status}`);
  const after = await get("/api/agent/me", key);
  step(after.status === 401, `check after revoke: ${after.status} (key refused)`);
}

main()
  .then(() => process.exit(failed ? 1 : 0))
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
