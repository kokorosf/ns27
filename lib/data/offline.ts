import fs from "node:fs/promises";
import path from "node:path";
import type { ScanResponse, Verdict } from "@/lib/types";

// Wifi fallback: reads the results cached in data/cache/ for the sample company.

const CACHE_DIR = path.join(process.cwd(), "data", "cache");

async function readJson<T>(file: string): Promise<T> {
  const full = path.join(CACHE_DIR, file);
  try {
    return JSON.parse(await fs.readFile(full, "utf8")) as T;
  } catch {
    throw new Error(`No cached result at data/cache/${file}. Run the cache script while online.`);
  }
}

export function scanOffline(): Promise<ScanResponse> {
  return readJson<ScanResponse>("scan.json");
}

export function verdictOffline(callId: string): Promise<Verdict> {
  if (!/^[a-z0-9-]+$/.test(callId)) throw new Error(`Unknown call id: ${callId}`);
  return readJson<Verdict>(`verdict-${callId}.json`);
}
