import type { ScanResponse, Verdict } from "@/lib/types";
import { mockScan, mockVerdict } from "./mock";

export type DataMode = "mock" | "live" | "offline";

/** DATA_MODE picks the source: "mock" (default), "live" or "offline". DEMO_OFFLINE=1 forces "offline". */
export function dataMode(): DataMode {
  if (process.env.DEMO_OFFLINE === "1") return "offline";
  const mode = process.env.DATA_MODE;
  return mode === "live" || mode === "offline" ? mode : "mock";
}

/** Free: the company profile and the list of matching calls. Never returns paid fields. */
export async function scanCompany(url: string): Promise<ScanResponse> {
  switch (dataMode()) {
    case "live":
      return (await import("./live/scan")).scanCompanyLive(url);
    case "offline":
      return (await import("./offline")).scanOffline();
    default:
      return mockScan(url);
  }
}

/** Paid: the verdict for one call and one company. Throws if the call is unknown or the data cannot be built. */
export async function buildVerdict(callId: string, companyUrl: string): Promise<Verdict> {
  switch (dataMode()) {
    case "live":
      return (await import("./live/verdict")).buildVerdictLive(callId, companyUrl);
    case "offline":
      return (await import("./offline")).verdictOffline(callId);
    default:
      return mockVerdict(callId, companyUrl);
  }
}
