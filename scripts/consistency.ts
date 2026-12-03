// Consistency check: does the same verdict come out the same when run again?
//   npx tsx --env-file=.env.local scripts/consistency.ts
//
// Runs each company + call pair RUNS times (live, same pages; Keenable keeps page fetches for an hour) and reports
// how often the recommendation agrees, and how often a rule quoted in more than one run got the same status.
// Writes research/consistency.md.

process.env.DB_PATH ??= "data/scripts.db";

import fs from "node:fs";
import path from "node:path";
import { buildVerdictLive } from "@/lib/data/live/verdict";
import { normalizeForMatch } from "@/lib/data/verify";
import type { Verdict } from "@/lib/types";

const RUNS = 3;
const PAIRS: [string, string][] = [
  ["https://kokorosf.github.io/kaukovahti/", "eic-challenge-smart-cities"],
  ["https://kokorosf.github.io/kaukovahti/", "cetp"],
  ["https://kokorosf.github.io/kaukovahti/", "dut"],
  ["https://kokorosf.github.io/kaukovahti/", "bf-sprint-grant"],
  ["https://www.polarnightenergy.com/", "eic-accelerator"],
  ["https://www.polarnightenergy.com/", "cetp"],
];

async function main() {
  const jobs = PAIRS.flatMap(([url, call]) => Array.from({ length: RUNS }, (_, i) => ({ url, call, run: i + 1 })));
  const results: { url: string; call: string; run: number; v?: Verdict; error?: string }[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (next < jobs.length) {
        const j = jobs[next++];
        try {
          results.push({ ...j, v: await buildVerdictLive(j.call, j.url) });
        } catch (err) {
          results.push({ ...j, error: err instanceof Error ? err.message : String(err) });
        }
      }
    }),
  );

  const rows: string[] = [];
  let recAgree = 0;
  let pairsWithRuns = 0;
  let ruleSame = 0;
  let ruleCompared = 0;
  for (const [url, call] of PAIRS) {
    const vs = results.filter((r) => r.url === url && r.call === call && r.v).map((r) => r.v!);
    if (vs.length < 2) {
      rows.push(`| ${host(url)} | ${call} | fewer than 2 runs succeeded | | |`);
      continue;
    }
    pairsWithRuns++;
    const recs = vs.map((v) => v.recommendation);
    const allSame = recs.every((r) => r === recs[0]);
    if (allSame) recAgree++;

    // Rules matched across runs by their quote: same quote, same status?
    const byQuote = new Map<string, string[]>();
    for (const v of vs) {
      for (const r of v.rules) {
        const key = normalizeForMatch(r.source.quote ?? r.text).slice(0, 120);
        byQuote.set(key, [...(byQuote.get(key) ?? []), r.status]);
      }
    }
    let same = 0;
    let compared = 0;
    for (const statuses of byQuote.values()) {
      if (statuses.length < 2) continue;
      compared++;
      if (statuses.every((s) => s === statuses[0])) same++;
    }
    ruleSame += same;
    ruleCompared += compared;
    rows.push(
      `| ${host(url)} | ${call} | ${recs.join(" · ")} | ${allSame ? "yes" : "**no**"} | ${same} of ${compared} | ${vs.map((v) => v.rules.length).join(" · ")} |`,
    );
  }

  const report = [
    "# Consistency: the same verdict, run again",
    "",
    `Run ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC with \`scripts/consistency.ts\`: ${PAIRS.length} company + call pairs, ${RUNS} live runs each (claude-sonnet-5-5 through the Claude Code CLI; the same pages each time).`,
    "",
    `- **Recommendation identical in all runs:** ${recAgree} of ${pairsWithRuns} pairs.`,
    `- **Rules quoted in more than one run with the same status every time:** ${ruleSame} of ${ruleCompared}.`,
    "",
    "| Company | Call | Recommendations | All the same | Same rule, same status | Rules per run |",
    "|---|---|---|---|---|---|",
    ...rows,
  ].join("\n");
  console.log(report);
  fs.writeFileSync(path.join(process.cwd(), "research", "consistency.md"), report + "\n");
}

function host(u: string): string {
  return new URL(u).hostname.replace(/^www\./, "");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
