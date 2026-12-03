import { connection } from "next/server";
import { balance, entries } from "@/lib/credits/ledger";
import { DEMO_USER_ID, type CreditsResponse } from "@/lib/types";

// GET → CreditsResponse: balance and history from CREEM's Customer Credits API (Track B).
export async function GET() {
  await connection(); // always answer at request time, never from a build-time copy
  try {
    const [b, e] = await Promise.all([balance(DEMO_USER_ID), entries(DEMO_USER_ID)]);
    return Response.json({ balance: b, entries: e } satisfies CreditsResponse);
  } catch (err) {
    const reason = err instanceof Error ? err.message : "CREEM unavailable";
    return Response.json({ balance: 0, entries: [], error: reason }, { status: 503 });
  }
}
