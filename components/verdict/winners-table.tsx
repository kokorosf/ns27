import type { RoundChanges, WinnerProfile } from "@/lib/types";
import { fmtDate } from "@/lib/ui/format";
import { Block, Src } from "./parts";

/** Past winners profiled from their own websites (Keenable SELECT). Every cell is read from the winner's page. */
export function WinnersTable({ rows }: { rows: WinnerProfile[] }) {
  return (
    <Block
      title={`Past winners, from their own sites (${rows.length})`}
      note="read with Keenable SELECT"
    >
      <details className="group">
        <summary className="inline-flex min-h-11 items-center rounded-lg border-[1.5px] border-line-strong px-4 text-[15px] font-medium hover:border-ink">
          <span className="mr-1.5 transition-transform group-open:rotate-90">
            ▸
          </span>
          Show all {rows.length}: product, customers and stage, each quoted from
          the winner&apos;s own site
        </summary>
        <div className="mt-3 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <thead className="bg-wash">
              <tr>
                <th className="label-caps px-3 py-2.5">Company</th>
                <th className="label-caps px-3 py-2.5">Product</th>
                <th className="label-caps px-3 py-2.5">Customers</th>
                <th className="label-caps px-3 py-2.5">Stage</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((w) => (
                <tr
                  key={`${w.company}-${w.sourceUrl}`}
                  className="border-t border-line align-top"
                >
                  <td className="px-3 py-2">
                    <div className="font-medium">{w.company}</div>
                    <div className="mt-1 text-sm text-ink-3">
                      {w.country ?? "country ?"} · <Src href={w.sourceUrl} />
                    </div>
                  </td>
                  <td className="px-3 py-2 text-ink-2">
                    {w.product ?? <Missing />}
                  </td>
                  <td className="px-3 py-2 text-ink-2">
                    {w.customers ?? <Missing />}
                  </td>
                  <td className="px-3 py-2 text-ink-2">
                    {w.stage ?? <Missing />}
                    {w.evidence.length > 0 && (
                      <details className="mt-1 text-sm">
                        <summary className="text-ink-3 underline">
                          quotes ({w.evidence.length})
                        </summary>
                        <ul className="mt-1 space-y-1">
                          {w.evidence.map((e, i) => (
                            <li key={i} className="text-ink-2">
                              <span className="text-ink-3">{e.field}:</span> “
                              {e.quote}”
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
      </details>
    </Block>
  );
}

function Missing() {
  return <span className="text-ink-3">not on their site</span>;
}

const KIND = {
  new: { label: "New", cls: "bg-pass-soft text-pass" },
  removed: { label: "Removed", cls: "bg-fail-soft text-fail" },
  changed: { label: "Changed", cls: "bg-unclear-soft text-unclear" },
} as const;

/** What changed since the previous edition of the call (Keenable Time Machine), each side quoted. */
export function ChangesBlock({ changes }: { changes: RoundChanges }) {
  const when = changes.previousCapturedAt
    ? `captured ${fmtDate(changes.previousCapturedAt)}`
    : "previous edition";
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
        <p className="text-[17px] text-ink-2">
          No rule changes found against the previous edition.
        </p>
      ) : (
        <ul className="-mt-3">
          {changes.items.map((c, i) => (
            <li key={i} className="border-b border-line py-3 text-base">
              <span
                className={`mr-2 rounded px-2 py-0.5 text-sm font-bold uppercase tracking-wide ${KIND[c.kind].cls}`}
              >
                {KIND[c.kind].label}
              </span>
              <span className="font-medium">{c.text}</span>
              {(c.quoteBefore || c.quoteNow) && (
                <div className="mt-2 grid gap-2 text-ink-2 sm:grid-cols-2">
                  {c.quoteBefore && (
                    <blockquote className="rounded-md bg-fail-soft/60 px-3 py-2">
                      <span className="label-caps mr-1">Before</span>“
                      {c.quoteBefore}”
                    </blockquote>
                  )}
                  {c.quoteNow && (
                    <blockquote className="rounded-md bg-pass-soft/70 px-3 py-2">
                      <span className="label-caps mr-1">Now</span>“{c.quoteNow}”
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
