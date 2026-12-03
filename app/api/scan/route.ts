import { LiveLimitReached, SampleOnly, scanCompany } from "@/lib/data";
import { recordScan } from "@/lib/scan-history";
import { DEMO_USER_ID } from "@/lib/types";

/** POST {url} -> ScanResponse. Free: the company profile and the matching calls, never paid fields. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Send JSON like {\"url\": \"https://example.com\"}." }, { status: 400 });
  }

  const raw = typeof (body as { url?: unknown })?.url === "string" ? (body as { url: string }).url.trim() : "";
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return Response.json({ error: "That doesn't look like a web address. Include https://." }, { status: 400 });
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return Response.json({ error: "Only http and https addresses are supported." }, { status: 400 });
  }

  try {
    // Kept for the workspace's list of earlier checks, with what changed since the last check of this website.
    return Response.json(recordScan(DEMO_USER_ID, await scanCompany(url.toString())));
  } catch (err) {
    if (err instanceof LiveLimitReached) return Response.json({ error: err.message }, { status: 429 });
    if (err instanceof SampleOnly) return Response.json({ error: err.message }, { status: 422 });
    console.error("scan failed", err);
    return Response.json({ error: "We couldn't read that website. Check the address, or try again in a moment." }, { status: 503 });
  }
}
