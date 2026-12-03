"use client";

import { ArrowUpRight } from "lucide-react";
import { createContext, useContext } from "react";
import { MOCK_SOURCE_URL } from "@/lib/types";

/** url → citation number for the card being shown (built from the verdict in verdict-card.tsx). */
export const SourceIndex = createContext<Map<string, number> | null>(null);

/** "https://www.eic.ec.europa.eu/x" → "eic.ec.europa.eu": the site a claim comes from, shown next to it. */
export function host(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

/**
 * Every source opens in a new tab and always shows the site it comes from (Stanford credibility guideline 1: make it easy
 * to verify). Without children it is a citation chip "[n] site ↗"; with children, an inline link followed by the site.
 * Mock sources are labelled so they can't pass for real data.
 */
export function Src({ href, children }: { href: string; children?: React.ReactNode }) {
  const index = useContext(SourceIndex);
  if (href === MOCK_SOURCE_URL) return <span className="rounded bg-wash px-1.5 text-sm text-ink-3">mock, no source</span>;
  const n = index?.get(href);
  if (children == null) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={`Source${n ? ` ${n}` : ""}: ${host(href)} (opens in a new tab)`}
        className="inline-flex h-7 max-w-full items-center gap-1.5 whitespace-nowrap rounded-md border border-line-strong bg-white px-2 align-middle font-mono text-sm font-medium text-cobalt no-underline transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-px hover:border-cobalt hover:bg-cobalt-soft hover:shadow-[0_4px_10px_-6px_rgb(29_63_216/0.6)]"
      >
        {n != null && <b className="font-semibold text-ink">{n}</b>}
        <span className="truncate">{host(href)}</span>
        <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" className="group font-semibold text-cobalt hover:text-cobalt-dark">
      <span className="underline underline-offset-2">{children}</span>
      <ArrowUpRight aria-hidden className="ml-0.5 inline size-4 align-[-2px]" />
      <span className="ml-1.5 font-mono text-sm font-normal text-ink-3">{host(href)}</span>
    </a>
  );
}

/** A section of the card: display heading over a heavy rule, an optional note on the right. */
export function Block({ title, note, children }: { title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b-2 border-ink pb-2.5">
        <h2 className="font-display text-[26px] font-bold tracking-tight">{title}</h2>
        {note && <span className="text-[15px] text-ink-3">{note}</span>}
      </div>
      {children}
    </section>
  );
}

/** Honesty label for anything we worked out rather than read: "(derived)". */
export function Derived() {
  return <span className="text-[15px] font-normal text-ink-3">(derived)</span>;
}
