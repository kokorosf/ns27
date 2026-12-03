"use client";

import { useEffect, useRef, useState } from "react";

/**
 * True once any pixel of the element is in the window (and stays true). Without IntersectionObserver it is true at once.
 * No negative margin: a figure half-visible at the window's bottom edge must count up, never sit at 0 on a projector.
 */
export function useInView<T extends Element>(rootMargin = "0px") {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setSeen(true)); // in a callback, not in the effect body
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, rootMargin]);
  return [ref, seen] as const;
}

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Counts from 0 to `value` once it scrolls into view (ease-out, ~0.9 s). Screen readers get the final value only;
 * with reduced motion the final value shows at once.
 */
export function CountUp({
  value,
  format = (n) => Math.round(n).toLocaleString("en-GB"),
  duration = 900,
  className,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  className?: string;
}) {
  const [ref, seen] = useInView<HTMLSpanElement>();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen || reduced()) return; // reduced motion: the render shows the final value, no animation
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, value, duration]);
  return (
    <span ref={ref} className={className}>
      <span aria-hidden>{format(!seen ? 0 : reduced() ? value : n)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}

/** Rises into view the first time it is scrolled to (for sections below the fold). `i` staggers siblings. */
export function Reveal({ children, className = "", i = 0 }: { children: React.ReactNode; className?: string; i?: number }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`${seen ? "animate-rise stagger" : "opacity-0"} ${className}`} style={{ "--i": i } as React.CSSProperties}>
      {children}
    </div>
  );
}
