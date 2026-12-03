import { MOCK_SOURCE_URL } from "@/lib/types";

/** Every source opens in a new tab. Mock sources are labelled so they can't pass for real data. */
export function Src({ href, children = "source" }: { href: string; children?: React.ReactNode }) {
  if (href === MOCK_SOURCE_URL) return <span className="rounded bg-zinc-100 px-1 text-xs text-zinc-500">mock, no source</span>;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-blue-700 underline underline-offset-2 hover:text-blue-900">
      {children}
    </a>
  );
}

export function Block({ title, note, children }: { title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <h4 className="mb-2 flex flex-wrap items-baseline gap-x-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
        {title}
        {note && <span className="font-normal normal-case tracking-normal text-zinc-400">{note}</span>}
      </h4>
      {children}
    </section>
  );
}

/** Honesty label for anything we worked out rather than read: "(derived)". */
export function Derived() {
  return <span className="text-xs font-normal text-zinc-500">(derived)</span>;
}
