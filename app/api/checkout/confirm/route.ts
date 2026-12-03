import { NextResponse, type NextRequest } from "next/server";
import { getCheckout, grantForCheckout, purchaseOf } from "@/lib/creem";

// CREEM redirects here after payment (success_url) with ?checkout_id=… (Track B, B4).
// Works without the webhook: look the checkout up at CREEM and grant its credits once.
export async function GET(req: NextRequest) {
  // Behind a reverse proxy (Caddy on Verda) req.nextUrl.origin is http://localhost:3000, so use the public APP_URL.
  const origin = process.env.APP_URL?.replace(/\/$/, "") || req.nextUrl.origin;
  const back = (ok: boolean) => NextResponse.redirect(new URL(`/checkout/return?ok=${ok ? 1 : 0}`, origin));
  const checkoutId = req.nextUrl.searchParams.get("checkout_id");
  if (!checkoutId) return back(false);
  try {
    const c = await getCheckout(checkoutId);
    const p = purchaseOf(c);
    if (c.status !== "completed" || !p) return back(false);
    await grantForCheckout(c.id || checkoutId, p.userId, p.pack);
    return back(true);
  } catch {
    return back(false);
  }
}
