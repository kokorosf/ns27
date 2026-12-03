// Backtest, near misses: companies that applied to the EIC Accelerator, passed the jury's quality bar and were not
// funded (they received the EIC "Seal of Excellence"). Losing applicants are otherwise unpublished; these companies
// announced it themselves or appear on a national Seal of Excellence list.
//
//   npx tsx --env-file=.env.local scripts/backtest-seal.ts
//
// Same verdict code and Time Machine setup as scripts/backtest.ts: every page is read as captured before the round.
// Writes research/backtest-seal.md.

import fs from "node:fs";
import path from "node:path";
process.env.DB_PATH ??= "data/scripts.db";
import { buildVerdictLive, type VerdictOptions } from "@/lib/data/live/verdict";
import type { Verdict } from "@/lib/types";

const EIC = "https://eic.ec.europa.eu";
interface Round { asOf: string; label: string; sources: VerdictOptions["sources"] }

// May–July 2026 cut-offs (same round as the winners in research/backtest-eic-2026.md), read as of 15 April 2026.
const MAY_JUL_2026: Round = {
  asOf: "2026-04-15T00:00:00Z",
  label: "May–July 2026 cut-offs, read as of 15 Apr 2026",
  sources: {
    rulesUrls: [`${EIC}/eic-funding-opportunities/eic-accelerator_en`, `${EIC}/eic-2026-work-programme_en`],
    resultsUrls: [
      `${EIC}/news/strong-interest-eic-accelerator-funding-923-companies-applying-final-2025-cut-2025-10-17_en`,
      `${EIC}/news/61-start-ups-and-smes-secure-eic-support-latest-round-eic-accelerator-2026-02-17_en`,
    ],
    winnersUrls: [`${EIC}/news/61-start-ups-and-smes-secure-eic-support-latest-round-eic-accelerator-2026-02-17_en`],
    roundLabel: "October 2025 cut-off (results 17 February 2026)",
    roundYear: 2026,
  },
};
// January–March 2026 cut-offs, read as of 15 December 2025.
const JAN_MAR_2026: Round = {
  asOf: "2025-12-15T00:00:00Z",
  label: "January–March 2026 cut-offs, read as of 15 Dec 2025",
  sources: {
    rulesUrls: [`${EIC}/eic-funding-opportunities/eic-accelerator_en`, `${EIC}/eic-2026-work-programme_en`],
    resultsUrls: [
      `${EIC}/news/health-space-40-start-ups-secure-eic-support-latest-round-eic-accelerator-2025-06-30_en`,
      `${EIC}/news/strong-interest-eic-accelerator-funding-923-companies-applying-final-2025-cut-2025-10-17_en`,
    ],
    winnersUrls: [`${EIC}/news/health-space-40-start-ups-secure-eic-support-latest-round-eic-accelerator-2025-06-30_en`],
    roundLabel: "March 2025 cut-off (results 30 June 2025)",
    roundYear: 2025,
  },
};

interface Case { name: string; url: string; round: Round; source: string }
const CASES: Case[] = [
  { name: "LiberaBio (ES)", url: "https://www.liberabio.com/", round: MAY_JUL_2026, source: "seedops.co, Oct 2026: Seal of Excellence, EIC Accelerator" },
  { name: "Next-Gen Leather (ES)", url: "https://next-genleather.com/", round: MAY_JUL_2026, source: "European Commission in Spain, 5 Oct 2026" },
  { name: "Tetraneuron (ES)", url: "https://tetraneuron.com/en/", round: MAY_JUL_2026, source: "tetraneuron.com, Oct 2026: 2026 EIC Accelerator open call" },
  { name: "Hermix (IT/ES)", url: "https://hermix.com/", round: JAN_MAR_2026, source: "hermix.com, 15 May 2026" },
  { name: "Palowise", url: "https://palowise.ai/", round: JAN_MAR_2026, source: "palowise.ai, 12 May 2026" },
  { name: "Avaneidi (IT)", url: "https://avaneidi.com/", round: JAN_MAR_2026, source: "avaneidi.com, 6 May 2026" },
  { name: "CaPow", url: "https://capow.energy/", round: JAN_MAR_2026, source: "capow.energy, 25 May 2026" },
  { name: "Orakl Oncology (FR)", url: "https://www.orakl-oncology.com/", round: JAN_MAR_2026, source: "EIC Community, 17 Jul 2026" },
];

async function main() {
  const label = { apply: "APPLY", apply_with_fixes: "APPLY WITH FIXES", dont_apply: "DON'T APPLY" } as const;
  const results = await Promise.all(
    CASES.map(async (c) => {
      const t = Date.now();
      try {
        const v: Verdict = await buildVerdictLive("eic-accelerator", c.url, { asOf: c.round.asOf, sources: c.round.sources });
        return { c, v, secs: (Date.now() - t) / 1000 };
      } catch (err) {
        return { c, error: err instanceof Error ? err.message : String(err), secs: (Date.now() - t) / 1000 };
      }
    }),
  );

  const rows = results.map(({ c, v, error, secs }) => {
    if (!v) return `| ${c.name} | ${c.round.label} | skipped: ${error?.slice(0, 70)} | | | ${secs.toFixed(0)} s |`;
    const n = (s: string) => v.rules.filter((r) => r.status === s).length;
    const decisive = v.rules.find((r) => r.status === "fail") ?? v.rules.find((r) => r.status === "unclear");
    return `| ${c.name} | ${c.round.label} | ${label[v.recommendation]} | ${n("pass")} / ${n("fail")} / ${n("unclear")} | ${decisive ? `${decisive.status}: ${decisive.text.replace(/\|/g, "/")}` : "all pass"} | ${secs.toFixed(0)} s |`;
  });
  const done = results.filter((r) => r.v);
  const notStopped = done.filter((r) => r.v!.recommendation !== "dont_apply").length;

  // The winners from research/backtest-eic-2026.md, for comparison.
  let winnersLine = "";
  try {
    const w = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "backtest-eic-2026.json"), "utf8")) as Array<{
      case: { group: string };
      verdict: Verdict | null;
    }>;
    const wv = w.filter((x) => x.case.group === "winner" && x.verdict).map((x) => x.verdict!);
    const avg = (vs: Verdict[], s: string) => (vs.reduce((a, v) => a + v.rules.filter((r) => r.status === s).length, 0) / vs.length).toFixed(1);
    const sv = done.map((r) => r.v!);
    winnersLine = `Average rules per verdict, pass / fail / unclear: **winners ${avg(wv, "pass")} / ${avg(wv, "fail")} / ${avg(wv, "unclear")}** (${wv.length} companies), **near misses ${avg(sv, "pass")} / ${avg(sv, "fail")} / ${avg(sv, "unclear")}** (${sv.length}).`;
  } catch {
    // no winners file
  }

  const report = [
    "# Backtest: near misses (EIC Seal of Excellence)",
    "",
    `Run ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC with \`scripts/backtest-seal.ts\`. These companies **applied to the EIC Accelerator, passed the jury's quality bar and were not funded** (Seal of Excellence), found with Keenable SELECT in their own announcements and national Seal of Excellence lists. Every page was read with Keenable Time Machine as captured before their round, with the same code as the winners backtest.`,
    "",
    "| Company | Round | Verdict | Pass / fail / unclear | Deciding rule | Time |",
    "|---|---|---|---|---|---|",
    ...rows,
    "",
    `**Near misses not stopped (apply or apply with fixes): ${notStopped} of ${done.length}.** ${winnersLine}`,
    "",
    "What it means: companies the jury rated highly but couldn't fund look the same to the card as the winners did. That is the honest result. The card screens eligibility and shows the round's real odds. It doesn't predict the jury, and it doesn't claim to. A Seal of Excellence company that later applied again and won (Matteco, Destina Genomica) was left out.",
  ].join("\n");
  console.log(report);
  fs.writeFileSync(path.join(process.cwd(), "research", "backtest-seal.md"), report + "\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
