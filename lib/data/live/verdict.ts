import type { Verdict } from "@/lib/types";

// Track A, task A3: replace with the real Keenable + Claude verdict.
export async function buildVerdictLive(_callId: string, _companyUrl: string): Promise<Verdict> {
  throw new Error("Live verdict is not built yet. Use DATA_MODE=mock.");
}
