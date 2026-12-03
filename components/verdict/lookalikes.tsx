import type { Lookalikes as LookalikesT, Winner } from "@/lib/types";
import { eur } from "@/lib/ui/format";
import { Block, Src } from "./parts";

function WinnerRow({ w }: { w: Winner }) {
  return (
    <tr className="border-t border-line align-top">
      <td className="py-3 pr-3 font-semibold">
        {w.company}
        {w.country && <span className="ml-1.5 font-normal text-ink-3">{w.country}</span>}
      </td>
      <td className="py-3 pr-3 font-mono text-[15px]">
        {w.year}
        {w.amountEur != null && <div className="text-ink-3">{eur(w.amountEur)}</div>}
      </td>
      <td className="py-3 pr-3 text-ink-2">{w.whySimilar ?? ""}</td>
      <td className="py-3 text-right">
        <Src href={w.source.url} />
      </td>
    </tr>
  );
}

function WinnerTable({ rows }: { rows: Winner[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-b border-line text-base">
        <thead>
          <tr className="text-left">
            <th className="label-caps py-2 pr-3">Company</th>
            <th className="label-caps py-2 pr-3">Year</th>
            <th className="label-caps py-2 pr-3">Why similar</th>
            <th className="label-caps py-2 text-right">Source</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((w) => (
            <WinnerRow key={`${w.company}-${w.year}`} w={w} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Winners like you: the pattern, the closest past winners, and (folded) the full winners list we found. */
export function Lookalikes({ lookalikes, winners }: { lookalikes: LookalikesT | null; winners: Winner[] }) {
  if (!lookalikes && winners.length === 0) {
    return (
      <Block title="Winners like you">
        <p className="text-[17px] text-ink-2">Not published: we found no list of past winners for this call.</p>
      </Block>
    );
  }
  const closest = new Set(lookalikes?.closest.map((w) => w.company));
  const others = winners.filter((w) => !closest.has(w.company));
  return (
    <Block title="Winners like you">
      {lookalikes && (
        <>
          <p className="mb-4 text-[17px] text-ink-2">{lookalikes.summary}</p>
          {lookalikes.closest.length > 0 && <WinnerTable rows={lookalikes.closest} />}
        </>
      )}
      {others.length > 0 && (
        <details className="group mt-3">
          <summary className="inline-flex min-h-11 items-center rounded-lg border-[1.5px] border-line-strong px-4 text-[15px] font-medium hover:border-ink">
            <span className="mr-1.5 transition-transform group-open:rotate-90">▸</span>
            {lookalikes ? `${others.length} more winners from the same rounds` : `${others.length} past winners`}
          </summary>
          <div className="mt-3">
            <WinnerTable rows={others} />
          </div>
        </details>
      )}
    </Block>
  );
}
