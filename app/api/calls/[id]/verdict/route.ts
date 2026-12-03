import { unlockVerdict } from "@/lib/credits/unlock";
import { DEMO_USER_ID } from "@/lib/types";

// Paywalled verdict (Track B, B2). The money rules live in lib/credits/unlock.ts, shared with agent access.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: callId } = await params;
  const body = (await req.json().catch(() => ({}))) as { companyUrl?: unknown };
  const r = await unlockVerdict(DEMO_USER_ID, callId, typeof body.companyUrl === "string" ? body.companyUrl : "");
  return Response.json(r.body, { status: r.httpStatus });
}
