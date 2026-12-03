import type { ScanResponse, Verdict } from "@/lib/types";
import { PublicError } from "@/lib/errors";
import { asOfInstant, splitAsOf } from "@/lib/as-of";
import { mockScan, mockVerdict } from "./mock";

export type DataMode = "mock" | "live" | "offline" | "hybrid";

/**
 * DATA_MODE picks the source: "mock" (default), "live", "offline" or "hybrid". DEMO_OFFLINE=1 forces "offline".
 * hybrid is for the public demo server: the sample company replays the cache (instant, no API cost), and any other
 * website runs live, within an hourly cap (LIVE_SCANS_PER_HOUR, LIVE_VERDICTS_PER_HOUR).
 */
export function dataMode(): DataMode {
  if (process.env.DEMO_OFFLINE === "1") return "offline";
  const mode = process.env.DATA_MODE;
  return mode === "live" || mode === "offline" || mode === "hybrid" ? mode : "mock";
}

/**
 * A Time Machine run (the address ends in #as-of=YYYY-MM-DD, see lib/as-of.ts): always live, read only from Keenable's
 * copies of the web captured before that day. Null when this isn't one; mock mode replays the mock data.
 */
async function timeMachineRun<T>(url: string, kind: "scan" | "verdict", run: (site: string, asOf: string) => Promise<T>): Promise<T | null> {
  const { url: site, asOf } = splitAsOf(url);
  if (!asOf) return null;
  const mode = dataMode();
  if (mode === "mock") return null;
  if (mode === "offline") throw new SampleOnly("The Time Machine reads Keenable live, so it isn't available offline.");
  if (mode === "hybrid") takeLiveSlot(kind);
  return run(site, asOf);
}

/** Free: the company profile and the list of matching calls. Never returns paid fields. */
export async function scanCompany(url: string): Promise<ScanResponse> {
  const past = await timeMachineRun(url, "scan", async (site, asOf) => (await import("./live/scan")).scanCompanyLive(site, { asOf }));
  if (past) return past;
  switch (dataMode()) {
    case "live":
      return (await import("./live/scan")).scanCompanyLive(url);
    case "offline":
      await onlyTheCachedCompany(url);
      return (await import("./offline")).scanOffline();
    case "hybrid":
      if (isSampleCompany(url)) return (await import("./offline")).scanOffline();
      takeLiveSlot("scan");
      return (await import("./live/scan")).scanCompanyLive(url);
    default:
      return mockScan(url);
  }
}

/** Paid: the verdict for one call and one company. Throws if the call is unknown or the data cannot be built. */
export async function buildVerdict(callId: string, companyUrl: string): Promise<Verdict> {
  const past = await timeMachineRun(companyUrl, "verdict", async (site, asOf) =>
    (await import("./live/verdict")).buildVerdictLive(callId, site, { asOf: asOfInstant(asOf) }),
  );
  if (past) return past;
  switch (dataMode()) {
    case "live":
      return (await import("./live/verdict")).buildVerdictLive(callId, companyUrl);
    case "offline":
      await onlyTheCachedCompany(companyUrl);
      return (await import("./offline")).verdictOffline(callId);
    case "hybrid":
      if (isSampleCompany(companyUrl)) {
        try {
          return await (await import("./offline")).verdictOffline(callId);
        } catch {
          // No cached verdict for this call: build it live.
        }
      }
      takeLiveSlot("verdict");
      return (await import("./live/verdict")).buildVerdictLive(callId, companyUrl);
    default:
      return mockVerdict(callId, companyUrl);
  }
}

// ---- hybrid mode ----

/** host + path, lowercased, without www., a trailing slash or index.html. "" if it isn't a URL. */
function normUrl(u: string): string {
  try {
    const x = new URL(u.trim());
    const path = x.pathname.replace(/\/index\.html?$/i, "").replace(/\/+$/, "");
    return `${x.hostname.replace(/^www\./, "")}${path}`.toLowerCase();
  } catch {
    return "";
  }
}

/** The sample company: SAMPLE_COMPANY_URL, or the backup copy this app serves at /sample-company/. */
export function isSampleCompany(url: string): boolean {
  const n = normUrl(url);
  if (!n) return false;
  const sample = process.env.SAMPLE_COMPANY_URL;
  if (sample && n === normUrl(sample)) return true;
  if (!n.endsWith("/sample-company")) return false;
  const host = n.slice(0, n.indexOf("/"));
  const appHost = normUrl(process.env.APP_URL || "http://localhost");
  return host === appHost.split("/")[0] || host === "localhost" || host.startsWith("localhost:") || host.startsWith("127.0.0.1");
}

/**
 * Offline mode replays one cached company. Any other website is refused with this, instead of silently getting the
 * sample company's results as if they were its own. The message is safe to show.
 */
export class SampleOnly extends PublicError {}

async function onlyTheCachedCompany(url: string): Promise<void> {
  if (isSampleCompany(url)) return;
  const cached = await (await import("./offline"))
    .scanOffline()
    .then((s) => s.company.url)
    .catch(() => null);
  if (cached && normUrl(url) === normUrl(cached)) return; // the cache's own company, even without SAMPLE_COMPANY_URL
  let host = url;
  try {
    host = new URL(url).hostname;
  } catch {}
  const sample = process.env.SAMPLE_COMPANY_URL || cached;
  throw new SampleOnly(
    `This demo server replays one cached sample company, so it can't read ${host} right now.` + (sample ? ` Try the sample company: ${sample}` : ""),
  );
}

/** A live call refused because the hourly cap on the demo server is used up. The message is safe to show. */
export class LiveLimitReached extends PublicError {}

const liveUse: Record<"scan" | "verdict", number[]> = { scan: [], verdict: [] };

function takeLiveSlot(kind: "scan" | "verdict"): void {
  const env = kind === "scan" ? process.env.LIVE_SCANS_PER_HOUR : process.env.LIVE_VERDICTS_PER_HOUR;
  const limit = Number(env || (kind === "scan" ? 30 : 15));
  const now = Date.now();
  const recent = liveUse[kind].filter((t) => now - t < 3_600_000);
  if (recent.length >= limit) {
    const sample = process.env.SAMPLE_COMPANY_URL;
    throw new LiveLimitReached(
      `This demo server has run its ${limit} live ${kind === "scan" ? "scans" : "verdicts"} for this hour. ` +
        `Try again later${sample ? `, or try the sample company ${sample}` : ""}.`,
    );
  }
  recent.push(now);
  liveUse[kind] = recent;
}

export function resetLiveUsageForTests(): void {
  liveUse.scan = [];
  liveUse.verdict = [];
}
