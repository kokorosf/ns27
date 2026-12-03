import { DEMO_USER_ID } from "@/lib/types";
import { isManager, MANAGER_ONLY, setLimit } from "@/lib/workspace";

// PATCH {monthlyLimit: number | null} → sets a member's monthly verdict limit (null = no limit).
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isManager(req, DEMO_USER_ID)) return Response.json({ error: MANAGER_ONLY }, { status: 403 });
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as { monthlyLimit?: unknown };
  try {
    const limit = body.monthlyLimit === null || body.monthlyLimit === undefined || body.monthlyLimit === "" ? null : Number(body.monthlyLimit);
    return Response.json(setLimit(DEMO_USER_ID, decodeURIComponent(id), limit));
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Could not set the limit" }, { status: 400 });
  }
}
