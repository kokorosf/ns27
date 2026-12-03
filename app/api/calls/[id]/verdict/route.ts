import { buildVerdict } from "@/lib/data";
import type { VerdictResponse } from "@/lib/types";

// STUB (Task 0). Track B, task B2 replaces this with the credit check:
// debit first, build the verdict, refund if it isn't verified.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as { companyUrl?: string };
  if (!body.companyUrl) {
    return Response.json({ status: "error", reason: "companyUrl is required", balance: 99 } satisfies VerdictResponse, { status: 400 });
  }
  try {
    const verdict = await buildVerdict(id, body.companyUrl);
    return Response.json({ status: "unlocked", verdict, balance: 99 } satisfies VerdictResponse);
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Verdict failed";
    return Response.json({ status: "error", reason, balance: 99 } satisfies VerdictResponse, { status: 503 });
  }
}
