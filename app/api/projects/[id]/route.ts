import { getProject } from "@/lib/scan-history";
import { DEMO_USER_ID } from "@/lib/types";

/** GET -> one company's stored summary and list of calls (free). stale = older than a day, so the page re-checks it. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = getProject(DEMO_USER_ID, decodeURIComponent(id));
  if (!project) return Response.json({ error: "This company isn't in your list yet. Add its website on the home page." }, { status: 404 });
  return Response.json(project);
}
