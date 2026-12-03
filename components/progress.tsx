"use client";

import { useEffect, useState } from "react";

/** Spinner with rotating step text, for scans and verdicts that take 10–60 seconds. */
export function Progress({ steps, active = true }: { steps: string[]; active?: boolean }) {
  const n = useTicker(active);
  if (!active) return null;
  return (
    <div role="status" className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
      <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900" />
      {steps[Math.min(n, steps.length - 1)]}
    </div>
  );
}

/** Advances one step every 3.5 s and stops on the last one (it never loops back to the first). */
function useTicker(active: boolean): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    const start = Date.now();
    const id = setInterval(() => setN(Math.floor((Date.now() - start) / 3500)), 300);
    return () => {
      clearInterval(id);
      setN(0);
    };
  }, [active]);
  return n;
}
