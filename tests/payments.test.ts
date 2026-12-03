import crypto from "node:crypto";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { resetDbForTests } from "@/lib/db";
import { mockVerdict } from "@/lib/data/mock";
import { balance, debit, ensureAccount, entries, grant, InsufficientCredits, refund, takeBack } from "@/lib/credits/ledger";
import { PAID_KEYS, type Verdict } from "@/lib/types";
import { fakeCreem } from "./fake-creem";
import { BUYER_COOKIE, safeNext } from "@/lib/creem";

// Money paths for Track B: ledger, paywalled verdict, checkout, webhook, return page.

const h = vi.hoisted(() => ({ impl: null as null | ((callId: string, companyUrl: string) => Promise<unknown>) }));
vi.mock("@/lib/data", () => ({ buildVerdict: (callId: string, companyUrl: string) => h.impl!(callId, companyUrl) }));

import { GET as verdictGET, POST as verdictPOST } from "@/app/api/calls/[id]/verdict/route";
import { POST as webhookPOST } from "@/app/api/webhooks/creem/route";
import { POST as checkoutPOST } from "@/app/api/checkout/route";
import { GET as confirmGET } from "@/app/api/checkout/confirm/route";
import { GET as invoicesGET } from "@/app/api/credits/invoices/route";
import { retryPendingRefunds } from "@/lib/credits/unlock";
import { PublicError } from "@/lib/errors";
import { withLabels } from "@/lib/credits/labels";
import { NextRequest } from "next/server";

const SECRET = "whsec_test";
const URL_ = "https://sample.example";
let creem: ReturnType<typeof fakeCreem>;

beforeEach(() => {
  resetDbForTests();
  creem = fakeCreem();
  vi.stubGlobal("fetch", creem.fetch);
  vi.stubEnv("CREEM_API_KEY", "creem_test_fake");
  vi.stubEnv("CREEM_API_BASE", "https://test-api.creem.io");
  vi.stubEnv("CREEM_WEBHOOK_SECRET", SECRET);
  vi.stubEnv("CREEM_PRODUCT_P1", "prod_p1");
  vi.stubEnv("CREEM_PRODUCT_P10", "prod_p10");
  vi.stubEnv("CREEM_PRODUCT_P50", "prod_p50");
  vi.stubEnv("CHECKOUT_RETRY_MS", "1");
  vi.stubEnv("REFUND_RETRY_MS", "1");
  h.impl = (callId, companyUrl) => mockVerdict(callId, companyUrl);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const unlock = (callId = "eic-challenge-smart-cities") =>
  verdictPOST(new Request(`http://localhost/api/calls/${callId}/verdict`, { method: "POST", body: JSON.stringify({ companyUrl: URL_ }) }), {
    params: Promise.resolve({ id: callId }),
  });
const noPaidKeys = (text: string) => {
  for (const k of PAID_KEYS) expect(text).not.toContain(`"${k}"`);
};
const signed = (event: unknown) => {
  const raw = JSON.stringify(event);
  const sig = crypto.createHmac("sha256", SECRET).update(raw).digest("hex");
  return new Request("http://localhost/api/webhooks/creem", { method: "POST", body: raw, headers: { "creem-signature": sig } });
};
const completed = (eventId: string, checkoutId: string, pack = "p10") => ({
  id: eventId,
  eventType: "checkout.completed",
  object: { id: checkoutId, status: "completed", metadata: { userId: "demo", pack }, product: { id: `prod_${pack}` } },
});

// ---- ledger ----

test("balance is 0 without an account, and debit without an account is InsufficientCredits", async () => {
  expect(await balance("demo")).toBe(0);
  await expect(debit("demo", "k", "r")).rejects.toBeInstanceOf(InsufficientCredits);
});

test("grant sends amount as a string with an idempotency key, and the same key twice adds once", async () => {
  await grant("demo", 10, "grant:ch_1", "ch_1");
  await grant("demo", 10, "grant:ch_1", "ch_1");
  expect(await balance("demo")).toBe(10);
  const credit = creem.calls.find((c) => c.path.endsWith("/credit"))!;
  expect(credit.body).toMatchObject({ amount: "10", idempotency_key: "grant:ch_1", reference: "ch_1" });
});

test("debit maps insufficient_balance to InsufficientCredits; refund restores the balance", async () => {
  await ensureAccount("demo");
  await expect(debit("demo", "k0", "r")).rejects.toBeInstanceOf(InsufficientCredits);
  await grant("demo", 1, "g", "g");
  const d = await debit("demo", "k1", "r");
  expect(await balance("demo")).toBe(0);
  await refund("demo", d.txnId, "r");
  await refund("demo", d.txnId, "r"); // idempotent
  expect(await balance("demo")).toBe(1);
});

// ---- paywalled verdict ----

test("no credits → 402 insufficient_credits with no paid keys", async () => {
  const res = await unlock();
  expect(res.status).toBe(402);
  const text = await res.text();
  expect(JSON.parse(text).status).toBe("insufficient_credits");
  noPaidKeys(text);
});

test("one credit + verified verdict → 200 unlocked, balance 0; second unlock of the same call is free", async () => {
  await grant("demo", 1, "g", "g");
  const r1 = await unlock();
  expect(r1.status).toBe(200);
  const b1 = await r1.json();
  expect(b1.status).toBe("unlocked");
  expect(b1.verdict.rules.length).toBeGreaterThan(0);
  expect(b1.balance).toBe(0);
  const r2 = await unlock();
  const b2 = await r2.json();
  expect(b2.status).toBe("unlocked");
  expect(b2.balance).toBe(0);
  expect(creem.calls.filter((c) => c.path.endsWith("/debit")).length).toBe(1);
});

test("unverified verdict → refunded, balance restored, no paid keys", async () => {
  await grant("demo", 1, "g", "g");
  h.impl = async (callId, companyUrl) => ({ ...(await mockVerdict(callId, companyUrl)), rules: [] }) as Verdict;
  const res = await unlock();
  expect(res.status).toBe(200);
  const text = await res.text();
  expect(JSON.parse(text)).toMatchObject({ status: "refunded", balance: 1 });
  noPaidKeys(text);
});

test("buildVerdict throws → 503 error, credit refunded, no paid keys", async () => {
  await grant("demo", 1, "g", "g");
  h.impl = async () => {
    throw new Error("Keenable timed out");
  };
  const res = await unlock();
  expect(res.status).toBe(503);
  const text = await res.text();
  expect(JSON.parse(text)).toMatchObject({ status: "error", balance: 1 });
  noPaidKeys(text);
});

test("GET check: locked with no paid keys before paying, the verdict after; never debits", async () => {
  const check = (callId = "eic-challenge-smart-cities", url = URL_) =>
    verdictGET(new Request(`http://localhost/api/calls/${callId}/verdict?companyUrl=${encodeURIComponent(url)}`), {
      params: Promise.resolve({ id: callId }),
    });
  await grant("demo", 1, "g", "g");
  const before = await check();
  expect(before.status).toBe(200);
  const text = await before.text();
  expect(JSON.parse(text)).toMatchObject({ status: "locked", balance: 1 });
  noPaidKeys(text);
  await unlock();
  const after = await (await check()).json();
  expect(after.status).toBe("unlocked");
  expect(after.verdict.rules.length).toBeGreaterThan(0);
  expect(after.balance).toBe(0);
  // another company, or no company: still locked
  noPaidKeys(await (await check("eic-challenge-smart-cities", "https://other.example")).text());
  noPaidKeys(await (await check("eic-challenge-smart-cities", "")).text());
  expect(creem.calls.filter((c) => c.path.endsWith("/debit")).length).toBe(1);
});

test("CREEM fails the refund twice: retried, the credit comes back, and the user is told so", async () => {
  await grant("demo", 1, "g", "g");
  h.impl = async () => {
    throw new Error("Keenable timed out");
  };
  creem.failReverse(2);
  const body = await (await unlock()).json();
  expect(body.reason).toContain("Your credit was refunded.");
  expect(await balance("demo")).toBe(1);
});

test("CREEM keeps failing the refund: never reported as refunded, kept pending, done by the next sweep", async () => {
  await grant("demo", 1, "g", "g");
  h.impl = async () => {
    throw new Error("Keenable timed out");
  };
  creem.failReverse(3);
  const text = await (await unlock()).text();
  expect(text).not.toContain("was refunded");
  expect(JSON.parse(text).reason).toContain("retried automatically");
  noPaidKeys(text);
  expect(await balance("demo")).toBe(0);
  expect(await retryPendingRefunds("demo")).toBe(1); // what the usage page and the next unlock run first
  expect(await balance("demo")).toBe(1);
  expect(await retryPendingRefunds("demo")).toBe(0); // done once
  expect(await balance("demo")).toBe(1);
});

test("a failed build shows a plain message, never internal paths; a message written for users passes through", async () => {
  await grant("demo", 2, "g", "g");
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  h.impl = async () => {
    throw new Error("No cached result at data/cache/verdict-x.json. Run the cache script while online.");
  };
  expect((await (await unlock()).json()).reason).toBe("We couldn't build this verdict right now. Your credit was refunded.");
  expect(log).toHaveBeenCalledWith("verdict build failed", expect.any(String), URL_, expect.stringContaining("data/cache"));
  h.impl = async () => {
    throw new PublicError("This demo server replays one cached sample company, so it can't read x.example right now.");
  };
  expect((await (await unlock()).json()).reason).toBe(
    "This demo server replays one cached sample company, so it can't read x.example right now. Your credit was refunded.",
  );
  expect(await balance("demo")).toBe(2);
  log.mockRestore();
});

test("retry after a refund is charged again (not a free replay of the reversed debit)", async () => {
  await grant("demo", 2, "g", "g");
  h.impl = async () => {
    throw new Error("down");
  };
  await unlock();
  expect(await balance("demo")).toBe(2);
  h.impl = (callId, companyUrl) => mockVerdict(callId, companyUrl);
  const res = await unlock();
  expect((await res.json()).status).toBe("unlocked");
  expect(await balance("demo")).toBe(1);
});

// ---- checkout + webhook + return page ----

test("checkout returns CREEM's checkout url and sends metadata", async () => {
  const res = await checkoutPOST(new Request("http://localhost/api/checkout", { method: "POST", body: JSON.stringify({ pack: "p10" }) }));
  expect(res.status).toBe(200);
  expect((await res.json()).checkoutUrl).toContain("creem.io");
  expect(creem.calls.find((c) => c.path === "/v1/checkouts")!.body).toMatchObject({ product_id: "prod_p10", metadata: { userId: "demo", pack: "p10" } });
  const bad = await checkoutPOST(new Request("http://localhost/api/checkout", { method: "POST", body: JSON.stringify({ pack: "p7" }) }));
  expect(bad.status).toBe(400);
});

test("bad signature → 401, balance unchanged", async () => {
  const req = signed(completed("evt_1", "ch_1"));
  const forged = new Request(req.url, { method: "POST", body: await req.text(), headers: { "creem-signature": "00" } });
  expect((await webhookPOST(forged)).status).toBe(401);
  expect(await balance("demo")).toBe(0);
});

test("checkout.completed → +10; same event twice → once; new event for the same checkout → once", async () => {
  expect((await webhookPOST(signed(completed("evt_1", "ch_1")))).status).toBe(200);
  expect(await balance("demo")).toBe(10);
  await webhookPOST(signed(completed("evt_1", "ch_1")));
  await webhookPOST(signed(completed("evt_2", "ch_1")));
  expect(await balance("demo")).toBe(10);
});

const refunded = (eventId: string, refundId: string, checkoutId: string, cents: number, paid = 4000, type = "refund.created") => ({
  id: eventId,
  eventType: type,
  object:
    type === "refund.created"
      ? { id: refundId, object: "refund", refund_amount: cents, transaction: { amount_paid: paid }, checkout: { id: checkoutId } }
      : { id: refundId, object: "dispute", amount: cents, transaction: { amount_paid: paid }, checkout: { id: checkoutId } },
});

test("refund.created takes the pack's credits back once; a half refund takes half; usage page shows it", async () => {
  await webhookPOST(signed(completed("evt_1", "ch_1")));
  expect(await balance("demo")).toBe(10);
  expect((await webhookPOST(signed(refunded("evt_r1", "ref_1", "ch_1", 2000)))).status).toBe(200);
  expect(await balance("demo")).toBe(5);
  await webhookPOST(signed(refunded("evt_r1", "ref_1", "ch_1", 2000))); // same event
  await webhookPOST(signed(refunded("evt_r2", "ref_1", "ch_1", 2000))); // same refund, new event id
  expect(await balance("demo")).toBe(5);
  expect((await entries("demo")).find((e) => e.kind === "clawback")).toMatchObject({ amount: 5, reference: "refund:ch_1" });
});

test("a refund another server already took back (same key, other amount → CREEM 409) counts as done, not a retry loop", async () => {
  await webhookPOST(signed(completed("evt_1", "ch_1")));
  await takeBack("demo", 3, "takeback:ref_1", "refund:ch_1"); // the other server, when the balance was different
  expect((await webhookPOST(signed(refunded("evt_r1", "ref_1", "ch_1", 4000)))).status).toBe(200);
  expect(await balance("demo")).toBe(7);
  expect((await webhookPOST(signed(refunded("evt_r1", "ref_1", "ch_1", 4000)))).status).toBe(200);
  expect(await balance("demo")).toBe(7);
});

test("a refund after spending takes back only what is left; unknown checkout → nothing; a dispute takes back too", async () => {
  await webhookPOST(signed(completed("evt_1", "ch_1")));
  for (const k of ["a", "b", "c"]) await debit("demo", k, "r");
  await webhookPOST(signed(refunded("evt_r1", "ref_1", "ch_1", 4000)));
  expect(await balance("demo")).toBe(0);
  expect((await webhookPOST(signed(refunded("evt_r2", "ref_2", "ch_unknown", 4000)))).status).toBe(200);
  await webhookPOST(signed(completed("evt_2", "ch_2")));
  expect(await balance("demo")).toBe(10);
  await webhookPOST(signed(refunded("evt_d1", "disp_1", "ch_2", 4000, 4000, "dispute.created")));
  expect(await balance("demo")).toBe(0);
});

test("refunding exactly the unused credits takes back exactly those (no floating-point loss): 29 of 50 at €3", async () => {
  await webhookPOST(signed(completed("evt_1", "ch_1", "p50")));
  expect(await balance("demo")).toBe(50);
  for (let i = 0; i < 21; i++) await debit("demo", `spend_${i}`, "r");
  // €87 of €150 back = 29 credits; 8700 / 15000 * 50 is 28.999… in floating point
  await webhookPOST(signed(refunded("evt_r1", "ref_1", "ch_1", 8700, 15000)));
  expect(await balance("demo")).toBe(0);
});

test("a refund larger than the payment takes back at most the pack", async () => {
  await webhookPOST(signed(completed("evt_1", "ch_1", "p50")));
  await webhookPOST(signed(refunded("evt_r1", "ref_1", "ch_1", 24500, 15000)));
  expect(await balance("demo")).toBe(0);
  await webhookPOST(signed(completed("evt_2", "ch_2", "p10")));
  expect(await balance("demo")).toBe(10); // the next pack is untouched
});

test("usage labels: the pack bought and the call's title, raw reference kept", async () => {
  await webhookPOST(signed(completed("evt_1", "ch_1")));
  await unlock("cetp");
  const rows = await withLabels(await entries("demo"));
  expect(rows.find((e) => e.kind === "grant")).toMatchObject({ label: "10 checks (€40)", reference: "ch_1" });
  expect(rows.find((e) => e.kind === "debit")).toMatchObject({ label: "Clean Energy Transition Partnership (CETP) joint call", reference: "unlock:cetp" });
});

test("other event types → 200, no change", async () => {
  const res = await webhookPOST(signed({ id: "evt_9", eventType: "subscription.paid", object: { id: "sub_1" } }));
  expect(res.status).toBe(200);
  expect(await balance("demo")).toBe(0);
});

test("return page: completed → grant and ok=1; pending → ok=0; confirm after webhook adds nothing", async () => {
  const start = await checkoutPOST(new Request("http://localhost/api/checkout", { method: "POST", body: JSON.stringify({ pack: "p10" }) }));
  const { checkoutId } = await start.json();
  const confirm = () => confirmGET(new NextRequest(`http://localhost/api/checkout/confirm?checkout_id=${checkoutId}`));
  let res = await confirm();
  expect(res.headers.get("location")).toContain("ok=0");
  expect(await balance("demo")).toBe(0);
  creem.complete(checkoutId);
  await webhookPOST(signed(completed("evt_5", checkoutId)));
  expect(await balance("demo")).toBe(10);
  res = await confirm();
  expect(res.headers.get("location")).toContain("ok=1");
  expect(await balance("demo")).toBe(10);
});

test("buy and unlock: only a call page is kept as the way back; a paid checkout returns there, a pending one doesn't", async () => {
  vi.stubEnv("APP_URL", "https://demo.example.com");
  const next = "/calls/eic-challenge-smart-cities?company=https%3A%2F%2Fkokorosf.github.io%2Fkaukovahti%2F&unlock=1";
  expect(safeNext(next)).toBe(next);
  for (const bad of ["https://evil.example/calls/x", "//evil.example", "/calls/../admin", "/credits", "/calls/x?a=b/c", "/calls/x#y", 42]) {
    expect(safeNext(bad)).toBeNull();
  }
  const start = (body: unknown) => checkoutPOST(new Request("http://localhost/api/checkout", { method: "POST", body: JSON.stringify(body) }));
  await start({ pack: "p10", next: "https://evil.example/" });
  expect(creem.calls.at(-1)!.body).toMatchObject({ metadata: { userId: "demo", pack: "p10" } });
  expect((creem.calls.at(-1)!.body as { metadata: object }).metadata).not.toHaveProperty("next");

  const { checkoutId } = await (await start({ pack: "p10", next })).json();
  expect(creem.calls.at(-1)!.body).toMatchObject({ metadata: { next } });
  const confirm = () => confirmGET(new NextRequest(`http://localhost:3000/api/checkout/confirm?checkout_id=${checkoutId}`));
  // pending: no way back yet, but the checkout id is kept so the return page's Refresh runs this check again
  expect((await confirm()).headers.get("location")).toBe(`https://demo.example.com/checkout/return?ok=0&checkout_id=${checkoutId}`);
  expect(await balance("demo")).toBe(0);
  creem.complete(checkoutId);
  expect((await confirm()).headers.get("location")).toBe(`https://demo.example.com${next}`);
  expect(await balance("demo")).toBe(10);
});

test("invoices: only the browser that paid opens the buyer's CREEM portal (shared wallet: others get nothing)", async () => {
  const invoices = (cookie?: string) =>
    invoicesGET(new NextRequest("http://localhost/api/credits/invoices", cookie ? { headers: { cookie } } : undefined));
  expect((await invoices()).status).toBe(404); // no purchase, no cookie
  const start = await checkoutPOST(new Request("http://localhost/api/checkout", { method: "POST", body: JSON.stringify({ pack: "p1" }) }));
  const { checkoutId } = await start.json();
  creem.complete(checkoutId);
  const back = await confirmGET(new NextRequest(`http://localhost/api/checkout/confirm?checkout_id=${checkoutId}`));
  expect(back.cookies.get(BUYER_COOKIE)).toMatchObject({ value: checkoutId, httpOnly: true });
  expect((await invoices()).status).toBe(404); // another visitor of the same demo wallet
  expect((await invoices(`${BUYER_COOKIE}=ch_not_ours`)).status).toBe(404);
  expect(creem.calls.some((c) => c.path === "/v1/customers/billing")).toBe(false);
  const mine = await invoices(`${BUYER_COOKIE}=${checkoutId}`);
  expect(mine.status).toBe(307);
  expect(mine.headers.get("location")).toBe("https://creem.io/test/portal/cust_buyer?token=t");
  expect(creem.calls.find((c) => c.path === "/v1/customers/billing")!.body).toEqual({ customer_id: "cust_buyer" });
});

test("return page redirects to the public APP_URL, not the proxy's localhost origin", async () => {
  vi.stubEnv("APP_URL", "https://demo.example.com/");
  const res = await confirmGET(new NextRequest("http://localhost:3000/api/checkout/confirm?checkout_id=ch_missing"));
  expect(res.headers.get("location")).toBe("https://demo.example.com/checkout/return?ok=0&checkout_id=ch_missing");
});
