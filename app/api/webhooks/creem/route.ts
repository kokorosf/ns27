import { getDb } from "@/lib/db";
import { grantForCheckout, purchaseOf, takeBackForRefund, verifySignature, type CheckoutInfo, type RefundInfo } from "@/lib/creem";

// CREEM webhook (Track B, B3): verify creem-signature over the raw body, process each event id once,
// grant a pack's credits once per checkout on checkout.completed, and take a pack's unspent credits back
// on refund.created / dispute.created.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("creem-signature"), process.env.CREEM_WEBHOOK_SECRET)) {
    return Response.json({ error: "invalid signature" }, { status: 401 });
  }
  let event: { id?: string; eventType?: string; object?: CheckoutInfo & RefundInfo };
  try {
    event = JSON.parse(raw);
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }
  if (!event.id) return Response.json({ error: "missing event id" }, { status: 400 });

  const db = getDb();
  if (db.prepare("SELECT 1 FROM webhook_events WHERE id = ?").get(event.id)) {
    return Response.json({ received: true, duplicate: true });
  }

  try {
    if (event.eventType === "checkout.completed" && event.object?.id) {
      const p = purchaseOf(event.object);
      if (p) await grantForCheckout(event.object.id, p.userId, p.pack);
    } else if ((event.eventType === "refund.created" || event.eventType === "dispute.created") && event.object) {
      await takeBackForRefund(event.object, event.eventType === "refund.created" ? "refund" : "dispute");
    }
  } catch (err) {
    // Not marked as processed, so CREEM's retry (or, for a purchase, the return page) can apply it later.
    const reason = err instanceof Error ? err.message : "webhook processing failed";
    return Response.json({ error: reason }, { status: 500 });
  }
  db.prepare("INSERT OR IGNORE INTO webhook_events(id, processed_at) VALUES (?, ?)").run(event.id, new Date().toISOString());
  return Response.json({ received: true });
}
