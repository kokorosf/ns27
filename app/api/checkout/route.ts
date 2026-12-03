import { createCheckout, isPack, safeNext } from "@/lib/creem";
import { DEMO_USER_ID } from "@/lib/types";
import { isManager } from "@/lib/workspace";

// POST {pack, next?} → {checkoutUrl}: a hosted CREEM checkout for a credit pack (Track B, B3).
// next: a call page to come back to after paying ("buy and unlock"); anything else is ignored.
export async function POST(req: Request) {
  // Workspace: only the manager buys credits for the agency (consultants and the agent ask the manager).
  if (!isManager(req, DEMO_USER_ID)) {
    return Response.json({ error: "Only the workspace manager can buy credits. Ask your manager, or switch 'Acting as' to the manager." }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as { pack?: unknown; next?: unknown };
  if (!isPack(body.pack)) return Response.json({ error: "pack must be one of p1, p10, p50" }, { status: 400 });
  try {
    const { checkoutUrl, checkoutId } = await createCheckout(body.pack, DEMO_USER_ID, safeNext(body.next));
    return Response.json({ checkoutUrl, checkoutId });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Checkout failed";
    return Response.json({ error: `Could not start the CREEM checkout: ${reason}` }, { status: 503 });
  }
}
