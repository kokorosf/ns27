import { NextResponse, type NextRequest } from "next/server";
import { BUYER_COOKIE, buyerCookieOptions, getCheckout, grantForCheckout, purchaseOf, safeNext, type CheckoutInfo } from "@/lib/creem";

// CREEM redirects here after payment (success_url) with ?checkout_id=… (Track B, B4).
// Works without the webhook: look the checkout up at CREEM and grant its credits once.
// "Buy and unlock": a paid checkout that carries metadata.next goes back to that call page, which unlocks it.

const PENDING_RETRIES = 3; // CREEM can redirect a moment before the checkout reads "completed"
const retryMs = () => Number(process.env.CHECKOUT_RETRY_MS ?? 700);

export async function GET(req: NextRequest) {
  // Behind a reverse proxy (Caddy on Verda) req.nextUrl.origin is http://localhost:3000, so use the public APP_URL.
  const origin = process.env.APP_URL?.replace(/\/$/, "") || req.nextUrl.origin;
  const checkoutId = req.nextUrl.searchParams.get("checkout_id");
  // Not completed yet: keep the checkout id, so the return page's Refresh can check this payment again (and then go
  // back to the call, for "buy and unlock"). Granting is once per checkout, so a retry is safe.
  const back = (ok: boolean) =>
    NextResponse.redirect(
      new URL(`/checkout/return?ok=${ok ? 1 : 0}${!ok && checkoutId ? `&checkout_id=${encodeURIComponent(checkoutId)}` : ""}`, origin),
    );
  if (!checkoutId) return back(false);
  try {
    let c: CheckoutInfo = await getCheckout(checkoutId);
    for (let i = 0; i < PENDING_RETRIES && c.status !== "completed"; i++) {
      await new Promise((r) => setTimeout(r, retryMs()));
      c = await getCheckout(checkoutId);
    }
    const p = purchaseOf(c);
    if (c.status !== "completed" || !p) return back(false);
    await grantForCheckout(c.id || checkoutId, p.userId, p.pack);
    const next = safeNext(c.metadata?.next);
    const res = next ? NextResponse.redirect(new URL(next, origin)) : back(true);
    res.cookies.set(BUYER_COOKIE, c.id || checkoutId, buyerCookieOptions()); // this browser paid: it may open the invoices
    return res;
  } catch {
    return back(false);
  }
}
