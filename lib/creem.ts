import crypto from "node:crypto";
import { getDb } from "@/lib/db";
import { balance, CreemError, creemFetch, grant, takeBack } from "@/lib/credits/ledger";
import { creemOffline } from "@/lib/credits/offline";
import { PACKS, type Pack } from "@/lib/types";

// CREEM checkout + webhook helpers (test mode). Docs: https://docs.creem.io/code/webhooks.md,
// https://docs.creem.io/features/checkout/checkout-api.md

export function isPack(p: unknown): p is Pack {
  return typeof p === "string" && p in PACKS;
}

function productId(pack: Pack): string {
  const id = { p1: process.env.CREEM_PRODUCT_P1, p10: process.env.CREEM_PRODUCT_P10, p50: process.env.CREEM_PRODUCT_P50 }[pack];
  if (!id) throw new Error(`CREEM_PRODUCT_${pack.toUpperCase()} is not set`);
  return id;
}

/** Pack for a CREEM product id, from the CREEM_PRODUCT_* env vars. */
export function packForProduct(product: string | undefined | null): Pack | null {
  if (!product) return null;
  for (const p of Object.keys(PACKS) as Pack[]) {
    if (process.env[`CREEM_PRODUCT_${p.toUpperCase()}`] === product) return p;
  }
  return null;
}

function appUrl(): string {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

/**
 * Where to send the buyer after paying, if not the generic return page: only a call page of this app
 * (`/calls/<id>?…`, as callHref builds it), so a checkout can't be turned into an open redirect.
 */
export function safeNext(next: unknown): string | null {
  if (typeof next !== "string" || next.length > 400) return null;
  return /^\/calls\/[A-Za-z0-9%._~!*'()-]+(\?[A-Za-z0-9%._~!*'()=&+-]*)?$/.test(next) ? next : null;
}

/** Creates a hosted CREEM checkout for a credit pack. The browser goes to checkoutUrl. `next`: see safeNext. */
export async function createCheckout(pack: Pack, userId: string, next?: string | null): Promise<{ checkoutUrl: string; checkoutId: string }> {
  if (creemOffline()) throw new Error("buying credits needs the network, and this server runs the offline demo ledger (CREEM_OFFLINE=1)");
  const back = safeNext(next);
  const c = await creemFetch<{ id: string; checkout_url: string }>("/v1/checkouts", {
    method: "POST",
    body: {
      product_id: productId(pack),
      request_id: `${userId}:${pack}:${Date.now()}`,
      success_url: `${appUrl()}/api/checkout/confirm`,
      metadata: back ? { userId, pack, next: back } : { userId, pack },
    },
  });
  return { checkoutUrl: c.checkout_url, checkoutId: c.id };
}

export interface CheckoutInfo {
  id: string;
  status: string;
  metadata?: { userId?: string; pack?: string; next?: string } | null;
  product?: { id?: string } | string | null;
  order?: { product?: string; customer?: string } | null;
  customer?: { id?: string } | string | null;
}

export async function getCheckout(checkoutId: string): Promise<CheckoutInfo> {
  return creemFetch<CheckoutInfo>(`/v1/checkouts?checkout_id=${encodeURIComponent(checkoutId)}`);
}

/** Who bought which pack, from a checkout object (webhook payload or GET /v1/checkouts). */
export function purchaseOf(c: CheckoutInfo): { userId: string; pack: Pack } | null {
  const userId = c.metadata?.userId;
  const product = typeof c.product === "string" ? c.product : c.product?.id ?? c.order?.product;
  const pack = isPack(c.metadata?.pack) ? c.metadata.pack : packForProduct(product);
  if (!userId || !pack) return null;
  return { userId, pack };
}

/** The parts of a refund.created or dispute.created object we use (docs.creem.io/code/webhooks.md, checked 3 Dec). */
export interface RefundInfo {
  id?: string;
  refund_amount?: number; // refund.created, in cents
  amount?: number; // dispute.created, in cents
  transaction?: { amount_paid?: number } | null;
  order?: { amount_paid?: number } | null;
  checkout?: { id?: string } | null;
}

/**
 * A pack refunded (refund.created) or charged back (dispute.created) at CREEM: take back its credits that are still
 * unspent, once per refund or dispute id. A partial refund takes back the same share of the pack, rounded down.
 * Verdicts already opened stay opened, and the balance never goes below zero.
 */
export async function takeBackForRefund(obj: RefundInfo, kind: "refund" | "dispute"): Promise<{ taken: number }> {
  const checkoutId = obj.checkout?.id;
  if (!obj.id || !checkoutId) return { taken: 0 };
  const db = getDb();
  if (db.prepare("SELECT 1 FROM takebacks WHERE refund_id = ?").get(obj.id)) return { taken: 0 };
  const g = db.prepare("SELECT user_id, credits FROM grants WHERE checkout_id = ?").get(checkoutId) as
    | { user_id: string; credits: number }
    | undefined;
  if (!g) return { taken: 0 }; // not a pack we credited
  const paid = obj.transaction?.amount_paid ?? obj.order?.amount_paid ?? 0;
  const back = kind === "refund" ? obj.refund_amount : obj.amount;
  // The refunded share of the pack's credits, in whole numbers (multiply before dividing: 8700 / 15000 * 50 is 28.999…
  // in floating point), never more than the pack, and never more than the balance left.
  const owed = paid > 0 && typeof back === "number" ? Math.min(g.credits, Math.floor((g.credits * back) / paid)) : g.credits;
  const take = Math.min(owed, await balance(g.user_id));
  if (take > 0) {
    try {
      await takeBack(g.user_id, take, `takeback:${obj.id}`, `${kind}:${checkoutId}`);
    } catch (err) {
      // 409 on this key: the take-back for this refund already went through with another amount (a second server on the
      // same wallet, after the balance moved). It is done, and recording it stops CREEM retrying the event forever.
      if (!(err instanceof CreemError && err.status === 409)) throw err;
    }
  }
  db.prepare("INSERT OR IGNORE INTO takebacks(refund_id, checkout_id, user_id, credits, created_at) VALUES (?, ?, ?, ?, ?)").run(
    obj.id,
    checkoutId,
    g.user_id,
    Math.max(take, 0),
    new Date().toISOString(),
  );
  return { taken: Math.max(take, 0) };
}

/** The buyer's CREEM customer id on a completed checkout (customer object, or order.customer). */
export function buyerOf(c: CheckoutInfo): string | null {
  const id = typeof c.customer === "string" ? c.customer : c.customer?.id ?? c.order?.customer;
  return id || null;
}

/**
 * The browser that paid: the return page stores the checkout id in this httpOnly cookie. The demo shares one wallet,
 * so without it any visitor could open the last buyer's portal (their email and invoices).
 */
export const BUYER_COOKIE = "gv_buyer";

export function buyerCookieOptions() {
  return { httpOnly: true, sameSite: "lax" as const, secure: appUrl().startsWith("https:"), path: "/", maxAge: 60 * 60 * 24 * 30 };
}

/** True when this checkout is a pack we credited to this user. */
export function boughtBy(userId: string, checkoutId: string | null | undefined): boolean {
  if (!checkoutId) return false;
  return Boolean(getDb().prepare("SELECT 1 FROM grants WHERE checkout_id = ? AND user_id = ?").get(checkoutId, userId));
}

/**
 * A link to the CREEM customer portal of the person who paid for this checkout (from the BUYER_COOKIE): every payment
 * with its invoice, where a consultancy can add its company name and address (CREEM is the merchant of record).
 * Null unless the checkout is a pack credited to this user.
 * Docs: https://docs.creem.io/api-reference/endpoint/create-customer-billing.md (checked 3 Dec).
 */
export async function invoicePortalLink(userId: string, checkoutId: string | null | undefined): Promise<string | null> {
  if (!checkoutId || !boughtBy(userId, checkoutId)) return null;
  const customerId = buyerOf(await getCheckout(checkoutId));
  if (!customerId) return null;
  const r = await creemFetch<{ customer_portal_link: string }>("/v1/customers/billing", { method: "POST", body: { customer_id: customerId } });
  return r.customer_portal_link || null;
}

/** creem-signature = HMAC-SHA256 hex of the raw body with the webhook secret. Constant-time compare. */
export function verifySignature(rawBody: string, signature: string | null, secret: string | undefined): boolean {
  if (!signature || !secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature.trim(), "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Adds the pack's credits once per checkout, whether the webhook or the return page gets here first.
 * Safe twice over: the local grants table, and CREEM's idempotency key `grant:<checkoutId>` with an identical body.
 */
export async function grantForCheckout(checkoutId: string, userId: string, pack: Pack): Promise<{ applied: boolean }> {
  const db = getDb();
  if (db.prepare("SELECT 1 FROM grants WHERE checkout_id = ?").get(checkoutId)) return { applied: false };
  const credits = PACKS[pack].credits;
  await grant(userId, credits, `grant:${checkoutId}`, checkoutId);
  const r = db
    .prepare("INSERT OR IGNORE INTO grants(checkout_id, user_id, pack, credits, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(checkoutId, userId, pack, credits, new Date().toISOString());
  return { applied: r.changes === 1 };
}
