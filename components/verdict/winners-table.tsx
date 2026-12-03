import type { RoundChanges, WinnerProfile } from "@/lib/types";
import { fmtDate } from "@/lib/ui/format";
import { Block, Src } from "./parts";

/** Past winners profiled from their own websites (Keenable SELECT). Every cell is read from the winner's page. */
export function WinnersTable({ rows }: { rows: WinnerProfile[] }) {
  return (
    <Block title={`Past winners, from their own sites (${rows.length})`} note="read with Keenable SELECT">
      <div className="overflow-x-auto rounded-lg border border-zinc-200">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-3 py-2 font-semibold">Company</th>
              <th className="px-3 py-2 font-semibold">Product</th>
              <th className="px-3 py-2 font-semibold">Customers</th>
              <th className="px-3 py-2 font-semibold">Stage</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((w) => (
              <tr key={`${w.company}-${w.sourceUrl}`} className="border-t border-zinc-100 align-top">
                <td className="px-3 py-2">
                  <div className="font-medium">{w.company}</div>
                  <div className="text-xs text-zinc-500">
                    {w.country ?? "country ?"} · <Src href={w.sourceUrl} />
                  </div>
                </td>
                <td className="px-3 py-2 text-zinc-700">{w.product ?? <Missing />}</td>
                <td className="px-3 py-2 text-zinc-700">{w.customers ?? <Missing />}</td>
                <td className="px-3 py-2 text-zinc-700">
                  {w.stage ?? <Missing />}
                  {w.evidence.length > 0 && (
                    <details className="mt-1 text-xs">
                      <summary className="cursor-pointer text-zinc-500">quotes ({w.evidence.length})</summary>
                      <ul className="mt-1 space-y-1">
                        {w.evidence.map((e, i) => (
                          <li key={i} className="italic text-zinc-600">
                            <span className="not-italic text-zinc-400">{e.field}:</span> “{e.quote}”
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Block>
  );
}

function Missing() {
  return <span className="text-zinc-400">not on their site</span>;
}

const KIND = {
  new: { label: "New", cls: "bg-emerald-100 text-emerald-900" },
  removed: { label: "Removed", cls: "bg-red-100 text-red-900" },
  changed: { label: "Changed", cls: "bg-amber-100 text-amber-900" },
} as const;

/** What changed since the previous edition of the call (Keenable Time Machine), each side quoted. */
export function ChangesBlock({ changes }: { changes: RoundChanges }) {
  const when = changes.previousCapturedAt ? `captured ${fmtDate(changes.previousCapturedAt)}` : "previous edition";
  return (
    <Block
      title={`Changed since last round (${changes.items.length})`}
      note={
        <>
          compared with the <Src href={changes.previousUrl}>{when}</Src>
        </>
      }
    >
      {changes.items.length === 0 ? (
        <p className="text-sm text-zinc-600">No rule changes found against the previous edition.</p>
      ) : (
        <ul className="space-y-3">
          {changes.items.map((c, i) => (
            <li key={i} className="text-sm">
              <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${KIND[c.kind].cls}`}>{KIND[c.kind].label}</span>
              <span className="font-medium">{c.text}</span>
              {(c.quoteBefore || c.quoteNow) && (
                <div className="mt-1 grid gap-1 pl-1 text-zinc-600 sm:grid-cols-2">
                  {c.quoteBefore && (
                    <blockquote className="border-l-2 border-red-200 pl-2 italic">
                      <span className="not-italic text-xs text-zinc-400">Before: </span>“{c.quoteBefore}”
                    </blockquote>
                  )}
                  {c.quoteNow && (
                    <blockquote className="border-l-2 border-emerald-300 pl-2 italic">
                      <span className="not-italic text-xs text-zinc-400">Now: </span>“{c.quoteNow}”
                    </blockquote>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}
