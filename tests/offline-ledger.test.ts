import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { getDb, resetDbForTests } from "@/lib/db";
import { mockVerdict } from "@/lib/data/mock";
import { balance, entries, grant } from "@/lib/credits/ledger";
import type { Verdict } from "@/lib/types";

// Offline demo ledger (CREEM_OFFLINE=1): the paywall works with the network down, on the same code path.

const h = vi.hoisted(() => ({ impl: null as null | ((callId: string, companyUrl: string) => Promise<unknown>) }));
vi.mock("@/lib/data", () => ({ buildVerdict: (callId: string, companyUrl: string) => h.impl!(callId, companyUrl) }));

import { POST as verdictPOST } from "@/app/api/calls/[id]/verdict/route";
import { POST as checkoutPOST } from "@/app/api/checkout/route";

const URL_ = "https://sample.example";
const network = vi.fn(async () => {
  throw new Error("network is down");
});

beforeEach(() => {
  resetDbForTests();
  network.mockClear();
  vi.stubGlobal("fetch", network);
  vi.stubEnv("CREEM_OFFLINE", "1");
  vi.stubEnv("OFFLINE_START_CREDITS", "2");
  vi.stubEnv("CREEM_API_KEY", "");
  h.impl = (callId, companyUrl) => mockVerdict(callId, companyUrl);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const unlock = async (callId: string) =>
  (
    await verdictPOST(new Request(`http://localhost/api/calls/${callId}/verdict`, { method: "POST", body: JSON.stringify({ companyUrl: URL_ }) }), {
      params: Promise.resolve({ id: callId }),
    })
  ).json();

test("offline: unlocks spend the demo credits with no network call; a repeat is free; then 402", async () => {
  expect(await unlock("cetp")).toMatchObject({ status: "unlocked", balance: 1 });
  expect(await unlock("cetp")).toMatchObject({ status: "unlocked", balance: 1 });
  expect(await unlock("eic-challenge-smart-cities")).toMatchObject({ status: "unlocked", balance: 0 });
  expect(await unlock("bf-sprint-grant")).toMatchObject({ status: "insufficient_credits", balance: 0 });
  expect(network).not.toHaveBeenCalled();
});

test("offline: an unverified verdict is refunded on the local ledger", async () => {
  h.impl = async (callId, companyUrl) => ({ ...(await mockVerdict(callId, companyUrl)), rules: [] }) as Verdict;
  expect(await unlock("cetp")).toMatchObject({ status: "refunded", balance: 2 });
  const kinds = (await entries("demo")).map((e) => e.kind);
  expect(kinds).toEqual(expect.arrayContaining(["credit", "debit", "refund"]));
});

test("offline: a wallet made online gets the demo credits under its own id; buying says it needs the network", async () => {
  getDb().prepare("INSERT INTO creem_accounts(user_id, creem_customer_id, creem_account_id) VALUES (?, ?, ?)").run("demo", "cust_real", "cca_real");
  expect(await balance("demo")).toBe(2);
  expect((await entries("demo"))[0]).toMatchObject({ kind: "credit", amount: 2, reference: "offline demo credits" });
  const res = await checkoutPOST(new Request("http://localhost/api/checkout", { method: "POST", body: JSON.stringify({ pack: "p10" }) }));
  expect(res.status).toBe(503);
  expect((await res.json()).error).toContain("offline");
  expect(network).not.toHaveBeenCalled();
});

test("offline ledger keeps CREEM's idempotency: same key and body once, same key with another body refused", async () => {
  await grant("x", 5, "k1", "r");
  await grant("x", 5, "k1", "r");
  expect(await balance("x")).toBe(7);
  await expect(grant("x", 6, "k1", "r")).rejects.toMatchObject({ status: 409 });
  expect(await balance("x")).toBe(7);
});
