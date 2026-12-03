import type { Lookalikes as LookalikesT, Winner } from "@/lib/types";
import { eur } from "@/lib/ui/format";
import { Block, Src } from "./parts";

function WinnerLine({ w }: { w: Winner }) {
  return (
    <>
      <span className="font-medium">{w.company}</span>
      <span className="text-zinc-500">
        {w.country && ` · ${w.country}`}
        {` · ${w.year}`}
        {w.amountEur != null && ` · ${eur(w.amountEur)}`}
      </span>
      {w.whySimilar && <span className="text-zinc-600"> · {w.whySimilar}</span>} <Src href={w.source.url} />
    </>
  );
}

/** Winners like you: the pattern, the closest past winners, and (folded) the full winners list we found. */
export function Lookalikes({ lookalikes, winners }: { lookalikes: LookalikesT | null; winners: Winner[] }) {
  if (!lookalikes && winners.length === 0) {
    return (
      <Block title="Winners like you">
        <p className="text-sm text-zinc-600">Not published: we found no list of past winners for this call.</p>
      </Block>
    );
  }
  const closest = new Set(lookalikes?.closest.map((w) => w.company));
  const others = winners.filter((w) => !closest.has(w.company));
  return (
    <Block title="Winners like you">
      {lookalikes && (
        <>
          <p className="text-sm">{lookalikes.summary}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {lookalikes.closest.map((w) => (
              <li key={`${w.company}-${w.year}`}>
                <WinnerLine w={w} />
              </li>
            ))}
          </ul>
        </>
      )}
      {others.length > 0 && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer text-zinc-600">
            {lookalikes ? `${others.length} more winners from the same rounds` : `${others.length} past winners`}
          </summary>
          <ul className="mt-1 space-y-1">
            {others.map((w) => (
              <li key={`${w.company}-${w.year}`}>
                <WinnerLine w={w} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </Block>
  );
}
