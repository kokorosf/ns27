import { paidVerdict, unlockVerdict } from "@/lib/credits/unlock";
import { DEMO_USER_ID } from "@/lib/types";
import { memberFromRequest } from "@/lib/workspace";

// Paywalled verdict (Track B, B2). The money rules live in lib/credits/unlock.ts, shared with agent access.

/** Unlock: takes one credit unless this call + company is already paid for. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: callId } = await params;
  const body = (await req.json().catch(() => ({}))) as { companyUrl?: unknown };
  const member = memberFromRequest(req, DEMO_USER_ID); // workspace member picked in the header (no login in the demo)
  const r = await unlockVerdict(DEMO_USER_ID, callId, typeof body.companyUrl === "string" ? body.companyUrl : "", member);
  return Response.json(r.body, { status: r.httpStatus });
}

/** Check: the verdict if it is already paid for, else { status: "locked" }. Never takes a credit. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: callId } = await params;
  const companyUrl = new URL(req.url).searchParams.get("companyUrl") ?? "";
  const r = await paidVerdict(DEMO_USER_ID, callId, companyUrl);
  return Response.json(r.body, { status: r.httpStatus, headers: { "cache-control": "no-store" } });
}
