"use client";

import { useEffect, useState } from "react";

/** Spinner with rotating step text, for scans and verdicts that take 10–60 seconds. */
export function Progress({ steps, active = true }: { steps: string[]; active?: boolean }) {
  const n = useTicker(active);
  if (!active) return null;
  const i = Math.min(n, steps.length - 1);
  return (
    <div role="status" className="relative flex animate-rise items-center gap-3 overflow-hidden rounded-xl border border-line bg-white px-4 py-3.5 text-[17px] text-ink-2">
      <span aria-hidden className="size-5 shrink-0 animate-spin rounded-full border-[2.5px] border-line border-t-cobalt" />
      <span key={i} className="min-w-0 flex-1 animate-rise">
        {steps[i]}
      </span>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] overflow-hidden bg-cobalt-soft">
        <span className="block h-full w-2/5 animate-indeterminate bg-cobalt" />
      </span>
      <span className="shrink-0 font-mono text-sm text-ink-3">
        step {i + 1} of {steps.length}
      </span>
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
