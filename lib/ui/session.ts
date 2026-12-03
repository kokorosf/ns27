"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { CallSummary, ScanResponse } from "@/lib/types";

// The free scan result lives in this browser tab, so the call page can show the locked card
// (title, funder, deadline) and the back link without scanning again. Nothing paid is stored here.
// Read through useSyncExternalStore: the server renders "nothing stored", the browser then fills it in without a hydration mismatch.

const SCAN_KEY = "gv:scan";
const LAST_CALL_KEY = "gv:lastCall";
export const BALANCE_EVENT = "gv:balance";

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function rawGet(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or storage full: the pages still work, they just can't remember the scan.
  }
  listeners.forEach((l) => l());
}

function parse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** The stored value as a string (stable between renders), or null on the server and when nothing is stored. */
function useRaw(key: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => rawGet(key),
    () => null,
  );
}

export const saveScan = (scan: ScanResponse) => write(SCAN_KEY, scan);

export function useStoredScan(): ScanResponse | null {
  const raw = useRaw(SCAN_KEY);
  return useMemo(() => parse<ScanResponse>(raw), [raw]);
}

export function useStoredCall(callId: string): CallSummary | null {
  const scan = useStoredScan();
  return useMemo(() => scan?.calls.find((c) => c.id === callId) ?? null, [scan, callId]);
}

/** The call page the user last opened, for "back to your call" after a checkout. */
export const saveLastCall = (href: string) => write(LAST_CALL_KEY, href);

export function useLastCall(): string | null {
  const raw = useRaw(LAST_CALL_KEY);
  return useMemo(() => parse<string>(raw), [raw]);
}

/** Tells the header the balance changed (after an unlock or a refund) without another CREEM call. */
export function announceBalance(balance: number) {
  window.dispatchEvent(new CustomEvent(BALANCE_EVENT, { detail: balance }));
}

export function callHref(callId: string, companyUrl: string) {
  return `/calls/${encodeURIComponent(callId)}?company=${encodeURIComponent(companyUrl)}`;
}
