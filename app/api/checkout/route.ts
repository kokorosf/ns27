import { createCheckout, isPack } from "@/lib/creem";
import { DEMO_USER_ID } from "@/lib/types";

// POST {pack} → {checkoutUrl}: a hosted CREEM checkout for a credit pack (Track B, B3).
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { pack?: unknown };
  if (!isPack(body.pack)) return Response.json({ error: "pack must be one of p1, p10, p50" }, { status: 400 });
  try {
    const { checkoutUrl, checkoutId } = await createCheckout(body.pack, DEMO_USER_ID);
    return Response.json({ checkoutUrl, checkoutId });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Checkout failed";
    return Response.json({ error: `Could not start the CREEM checkout: ${reason}` }, { status: 503 });
  }
}
