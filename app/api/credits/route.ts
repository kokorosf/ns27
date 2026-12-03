import { connection, type NextRequest } from "next/server";
import { BUYER_COOKIE, boughtBy } from "@/lib/creem";
import { balance, entries } from "@/lib/credits/ledger";
import { retryPendingRefunds } from "@/lib/credits/unlock";
import { withLabels } from "@/lib/credits/labels";
import { creemOffline } from "@/lib/credits/offline";
import { DEMO_USER_ID, type CreditsResponse } from "@/lib/types";

// GET → CreditsResponse: balance and history from CREEM's Customer Credits API (Track B).
export async function GET(req: NextRequest) {
  await connection(); // always answer at request time, never from a build-time copy
  try {
    await retryPendingRefunds(DEMO_USER_ID).catch(() => 0); // a refund CREEM didn't confirm earlier goes through now
    const [b, e] = await Promise.all([balance(DEMO_USER_ID), entries(DEMO_USER_ID).then(withLabels)]);
    const invoices = boughtBy(DEMO_USER_ID, req.cookies.get(BUYER_COOKIE)?.value);
    return Response.json({ balance: b, entries: e, invoices, ...(creemOffline() ? { offline: true } : {}) } satisfies CreditsResponse);
  } catch (err) {
    const reason = err instanceof Error ? err.message : "CREEM unavailable";
    return Response.json({ balance: 0, entries: [], error: reason }, { status: 503 });
  }
}
