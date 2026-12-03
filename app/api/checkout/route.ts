import { PACKS, type Pack } from "@/lib/types";

// STUB (Task 0). Track B, task B3 replaces this with a real CREEM checkout.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { pack?: string };
  if (!body.pack || !(body.pack in PACKS)) {
    return Response.json({ error: "pack must be one of p1, p10, p50" }, { status: 400 });
  }
  const pack = body.pack as Pack;
  return Response.json({ checkoutUrl: `/checkout/return?ok=1&pack=${pack}` });
}
