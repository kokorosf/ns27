import { DEMO_USER_ID } from "@/lib/types";
import { addMember } from "@/lib/workspace";

// POST {name, monthlyLimit?} → adds a consultant to the workspace.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { name?: unknown; monthlyLimit?: unknown };
  try {
    const limit = body.monthlyLimit === null || body.monthlyLimit === undefined || body.monthlyLimit === "" ? null : Number(body.monthlyLimit);
    return Response.json(addMember(DEMO_USER_ID, typeof body.name === "string" ? body.name : "", limit));
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Could not add the member" }, { status: 400 });
  }
}
