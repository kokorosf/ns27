import { listProjects } from "@/lib/scan-history";
import { DEMO_USER_ID } from "@/lib/types";

/** GET -> the companies this workspace added, newest check first. Free. */
export async function GET() {
  return Response.json({ projects: listProjects(DEMO_USER_ID) });
}
