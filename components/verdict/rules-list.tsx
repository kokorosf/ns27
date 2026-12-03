import type { Rule } from "@/lib/types";
import { Block, Src } from "./parts";

const MARK = {
  pass: { sign: "✓", cls: "bg-emerald-100 text-emerald-800", label: "pass" },
  fail: { sign: "✗", cls: "bg-red-100 text-red-800", label: "fail" },
  unclear: { sign: "?", cls: "bg-amber-100 text-amber-800", label: "unclear" },
} as const;

/** Each rule: ✓ / ✗ / ?, the funder's own words, why it passes or fails for this company, and the source. */
export function RulesList({ rules }: { rules: Rule[] }) {
  const n = (s: Rule["status"]) => rules.filter((r) => r.status === s).length;
  return (
    <Block title={`Rules, quoted from the funder (${rules.length})`} note={`${n("pass")} pass · ${n("fail")} fail · ${n("unclear")} unclear`}>
      <ul className="space-y-3">
        {rules.map((r, i) => {
          const m = MARK[r.status];
          return (
            <li key={i} className="flex gap-3">
              <span
                aria-label={m.label}
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${m.cls}`}
              >
                {m.sign}
              </span>
              <div className="min-w-0 text-sm">
                <div className="font-medium">
                  {r.text}
                  {r.status === "unclear" && <span className="ml-2 text-xs font-normal text-amber-800">unclear</span>}
                </div>
                {r.source.quote && (
                  <blockquote className="mt-1 border-l-2 border-zinc-200 pl-2 italic text-zinc-600">“{r.source.quote}”</blockquote>
                )}
                <div className="mt-1 text-zinc-600">
                  {r.why} <Src href={r.source.url} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Block>
  );
}
