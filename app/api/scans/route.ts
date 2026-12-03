import { listScans, storedScan } from "@/lib/scan-history";
import { DEMO_USER_ID } from "@/lib/types";

/** GET -> the websites this workspace checked before. GET ?url= -> that website's stored list of calls. Free. */
export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("url");
  if (!url) return Response.json({ scans: listScans(DEMO_USER_ID) });
  const scan = storedScan(DEMO_USER_ID, url);
  if (!scan) return Response.json({ error: "This website hasn't been checked yet." }, { status: 404 });
  return Response.json(scan);
}
