import { watchCall, watchStatus } from "@/lib/watch";

// "Watch this call" (Keenable Monitors). POST starts watching (idempotent), GET returns the monitors and any updates.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    return Response.json(await watchCall(id));
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Watch failed" }, { status: 503 });
  }
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    return Response.json(await watchStatus(id));
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Watch status failed" }, { status: 503 });
  }
}
