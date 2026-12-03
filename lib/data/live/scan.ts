import type { ScanResponse } from "@/lib/types";

// Track A, task A2: replace with the real Keenable + Claude scan.
export async function scanCompanyLive(_url: string): Promise<ScanResponse> {
  throw new Error("Live scan is not built yet. Use DATA_MODE=mock.");
}
