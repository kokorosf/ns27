import crypto from "node:crypto";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { resetDbForTests } from "@/lib/db";
import { mockVerdict } from "@/lib/data/mock";
import { balance, grant } from "@/lib/credits/ledger";
import { fakeCreem } from "./fake-creem";

// CREEM Agentic Marketplace (lib/agents.ts): CREEM's marketplace.grant.requested asks, answered in the webhook reply,
// and the agent's key on our MCP server and check endpoint.

const h = vi.hoisted(() => ({ impl: null as null | ((callId: string, companyUrl: string) => Promise<unknown>) }));
vi.mock("@/lib/data", () => ({
  buildVerdict: (callId: string, companyUrl: string) => h.impl!(callId, companyUrl),
  scanCompany: async () => ({ company: { name: "x" }, calls: [] }),
}));

import { POST as webhookPOST } from "@/app/api/webhooks/creem/route";
import { POST as mcpPOST } from "@/app/api/mcp/route";
import { GET as meGET } from "@/app/api/agent/me/route";

const SECRET = "whsec_test";
let creem: ReturnType<typeof fakeCreem>;

beforeEach(() => {
  resetDbForTests();
  creem = fakeCreem();
  vi.stubGlobal("fetch", creem.fetch);
  vi.stubEnv("CREEM_API_KEY", "creem_test_fake");
  vi.stubEnv("CREEM_API_BASE", "https://test-api.creem.io");
  vi.stubEnv("CREEM_WEBHOOK_SECRET", SECRET);
  vi.stubEnv("CREEM_PRODUCT_P10", "prod_p10");
  vi.stubEnv("AGENT_API_KEY", "demo-agent-key");
  h.impl = (callId, companyUrl) => mockVerdict(callId, companyUrl);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

let ev = 0;
type Ask = { action: string; grantId?: string; operationId?: string; productId?: string; orderId?: string; test?: boolean };
const ask = async ({ action, grantId = "grt_1", operationId, productId = "prod_p10", orderId = "ord_1", test = false }: Ask, eventId?: string) => {
  const raw = JSON.stringify({
    id: eventId ?? `evt_${++ev}`,
    eventType: "marketplace.grant.requested",
    created_at: Date.now(),
    object: {
      storeId: "sto_1",
      grantId,
      operationId: operationId ?? `op_${action}_${ev}`,
      action,
      deadlineAt: null,
      productId,
      order: { id: orderId, status: "paid", amountMinor: 4000, currency: "EUR", transactionId: "tran_1" },
      ...(test ? { test: true, reason: action.startsWith("revoke") ? "test" : undefined } : {}),
    },
  });
  const sig = crypto.createHmac("sha256", SECRET).update(raw).digest("hex");
  const res = await webhookPOST(new Request("http://localhost/api/webhooks/creem", { method: "POST", body: raw, headers: { "creem-signature": sig } }));
  return { status: res.status, body: await res.json() };
};
const me = (key: string) => meGET(new Request("http://localhost/api/agent/me", { headers: { "x-api-key": key } }));
const tool = async (key: string, name: string, args: Record<string, unknown> = {}) => {
  const res = await mcpPOST(
    new Request("http://localhost/api/mcp", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "x-api-key": key },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
    }),
  );
  if (res.status !== 200) return { status: res.status, text: "" };
  const d = await res.json();
  return { status: 200, text: (d.result?.content?.[0]?.text as string) ?? JSON.stringify(d) };
};

test("provision: the agent gets a key and a wallet of its own with the pack's credits; a repeated ask gets the same answer", async () => {
  const first = await ask({ action: "provision", operationId: "op_p" }, "evt_p");
  expect(first.status).toBe(200);
  expect(first.body).toMatchObject({ status: "ready", account_ref: "mkt_grt_1", entitlement: { credits: 10 } });
  const key = first.body.env.GRANT_VERDICT_API_KEY as string;
  expect(key).toMatch(/^gv_/);
  expect(first.body.key_hint).toBe(key.slice(-4));
  expect(Object.keys(first.body).sort()).toEqual(["account_ref", "entitlement", "env", "key_hint", "status"]); // CREEM refuses unknown fields

  expect((await ask({ action: "provision", operationId: "op_p" }, "evt_p")).body).toEqual(first.body); // same event again
  expect((await ask({ action: "provision", operationId: "op_p" })).body).toEqual(first.body); // same operation, new delivery
  expect(await balance("mkt_grt_1")).toBe(10); // credited once

  const check = await me(key);
  expect(check.status).toBe(200);
  expect(await check.json()).toMatchObject({ account_ref: "mkt_grt_1", balance: 10 });
});

test("the agent's key spends its own wallet on the MCP server; the demo wallet is untouched; unknown keys are refused", async () => {
  await grant("demo", 3, "g", "g");
  const key = (await ask({ action: "provision" })).body.env.GRANT_VERDICT_API_KEY as string;

  const v = await tool(key, "get_verdict", { call_id: "cetp", website: "https://sample.example" });
  expect(v.text).toContain("Credits left: 9.");
  expect(await balance("mkt_grt_1")).toBe(9);
  expect(await balance("demo")).toBe(3);
  expect((await tool(key, "get_balance")).text).toBe("Balance: 9 credits.");
  expect((await tool("demo-agent-key", "get_balance")).text).toBe("Balance: 3 credits.");

  expect((await tool("gv_not-a-real-key", "get_balance")).status).toBe(401);
  expect((await me("gv_not-a-real-key")).status).toBe(401);
  expect((await tool("wrong", "get_balance")).status).toBe(401);
});

test("top_up adds the new order's credits once; revoke_credit takes back only what is unspent", async () => {
  const key = (await ask({ action: "provision" })).body.env.GRANT_VERDICT_API_KEY as string;
  expect((await ask({ action: "top_up", operationId: "op_t", orderId: "ord_2" })).body).toEqual({ status: "ready" });
  await ask({ action: "top_up", operationId: "op_t", orderId: "ord_2" });
  expect(await balance("mkt_grt_1")).toBe(20);

  await tool(key, "get_verdict", { call_id: "cetp", website: "https://sample.example" });
  expect((await ask({ action: "revoke_credit", orderId: "ord_2" })).body).toEqual({ status: "ready" });
  expect(await balance("mkt_grt_1")).toBe(9); // 19 - 10
  expect((await me(key)).status).toBe(200); // the key still works
});

test("revoke (full refund or chargeback) switches the key off; later top-ups fail so CREEM refunds them", async () => {
  const key = (await ask({ action: "provision" })).body.env.GRANT_VERDICT_API_KEY as string;
  expect((await ask({ action: "revoke" })).body).toEqual({ status: "ready" });
  expect((await me(key)).status).toBe(401);
  expect((await tool(key, "get_balance")).status).toBe(401);
  expect((await ask({ action: "top_up", orderId: "ord_3" })).body).toMatchObject({ status: "failed" });
  expect((await ask({ action: "provision", operationId: "op_again" })).body).toMatchObject({ status: "failed" });
});

test("a revoke that arrives before its provision is kept: the late provision is refused (QA by ns27-ed)", async () => {
  expect((await ask({ action: "revoke", grantId: "grt_early" })).body).toEqual({ status: "ready" });
  expect((await ask({ action: "provision", grantId: "grt_early" })).body).toMatchObject({ status: "failed" });
  expect(await balance("mkt_grt_early")).toBe(0);
});

test("a test grant takes no paid orders; an operationId reused for another ask is refused (QA by ns27-ed)", async () => {
  const key = (await ask({ action: "provision", grantId: "grt_t", test: true })).body.env.GRANT_VERDICT_API_KEY as string;
  expect((await ask({ action: "top_up", grantId: "grt_t", orderId: "ord_9" })).body).toMatchObject({ status: "failed" });
  expect((await ask({ action: "provision", grantId: "grt_t", operationId: "op_paid" })).body).toMatchObject({ status: "failed" });
  expect(await balance("mkt_grt_t")).toBe(0);
  expect((await me(key)).status).toBe(200);

  expect((await ask({ action: "provision", grantId: "grt_a", operationId: "op_same" })).body).toMatchObject({ status: "ready" });
  expect((await ask({ action: "provision", grantId: "grt_b", operationId: "op_same" })).body).toMatchObject({ status: "failed" });
  expect(await balance("mkt_grt_b")).toBe(0);
});

test("CREEM's review test: test asks give a working key with no credits, then close it", async () => {
  const p = await ask({ action: "provision", grantId: "grt_review", test: true });
  expect(p.body).toMatchObject({ status: "ready", entitlement: { credits: 0 } });
  const key = p.body.env.GRANT_VERDICT_API_KEY as string;
  expect((await me(key)).status).toBe(200);
  expect((await ask({ action: "top_up", grantId: "grt_review", test: true })).body).toEqual({ status: "ready" });
  expect(await balance("mkt_grt_review")).toBe(0);
  expect((await ask({ action: "revoke", grantId: "grt_review", test: true })).body).toEqual({ status: "ready" });
  expect((await me(key)).status).toBe(401);
});

test("an ask for another product fails (CREEM refunds the buyer); a CREEM outage answers pending; a forged ask is refused", async () => {
  expect((await ask({ action: "provision", productId: "prod_other" })).body).toMatchObject({ status: "failed" });

  vi.stubGlobal("fetch", async () => {
    throw new Error("network down");
  });
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  expect((await ask({ action: "provision", grantId: "grt_2", operationId: "op_down" })).body).toEqual({ status: "pending" });
  vi.stubGlobal("fetch", creem.fetch);
  const retried = await ask({ action: "provision", grantId: "grt_2", operationId: "op_down" });
  expect(retried.body).toMatchObject({ status: "ready", entitlement: { credits: 10 } });
  expect(await balance("mkt_grt_2")).toBe(10);
  log.mockRestore();

  const raw = JSON.stringify({ id: "evt_f", eventType: "marketplace.grant.requested", object: { grantId: "g", operationId: "o", action: "provision" } });
  const forged = await webhookPOST(new Request("http://localhost/api/webhooks/creem", { method: "POST", body: raw, headers: { "creem-signature": "00" } }));
  expect(forged.status).toBe(401);
});
