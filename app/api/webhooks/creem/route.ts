import { getDb } from "@/lib/db";
import { grantForCheckout, purchaseOf, verifySignature, type CheckoutInfo } from "@/lib/creem";

// CREEM webhook (Track B, B3): verify creem-signature over the raw body, process each event id once,
// and grant a pack's credits once per checkout on checkout.completed.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("creem-signature"), process.env.CREEM_WEBHOOK_SECRET)) {
    return Response.json({ error: "invalid signature" }, { status: 401 });
  }
  let event: { id?: string; eventType?: string; object?: CheckoutInfo };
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

  if (event.eventType === "checkout.completed" && event.object?.id) {
    const p = purchaseOf(event.object);
    if (p) {
      try {
        await grantForCheckout(event.object.id, p.userId, p.pack);
      } catch (err) {
        // Not marked as processed, so CREEM's retry (or the return page) can grant later.
        const reason = err instanceof Error ? err.message : "grant failed";
        return Response.json({ error: reason }, { status: 500 });
      }
    }
  }
  db.prepare("INSERT OR IGNORE INTO webhook_events(id, processed_at) VALUES (?, ?)").run(event.id, new Date().toISOString());
  return Response.json({ received: true });
}
