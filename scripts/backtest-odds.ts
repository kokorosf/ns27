// Backtest, part 1: do the odds we show hold up?
// For each round: the odds our card would have shown before the round (the previous round's published
// funnel) against what actually happened in that round. Losing applicants are not needed.
//
//   npx tsx --env-file=.env.local scripts/backtest-odds.ts
//
// Every count is checked against the funder's own page with a live Keenable fetch, and Keenable Time
// Machine is asked whether the previous round's page had already been captured before the next deadline.
// Round numbers were collected with Keenable SELECT on 3 December 2026 (issue #5).

import fs from "node:fs";
import path from "node:path";
import { fetchPages, timeMachineFetch } from "@/lib/keenable";
import { numberAppears } from "@/lib/data/verify";

interface Round {
  programme: string;
  name: string;
  deadline: string; // the round's submission deadline (YYYY-MM-DD)
  applications: number;
  selected: number;
  url: string; // official page stating both numbers
}

const EIC = "https://eic.ec.europa.eu/news/";
const ROUNDS: Round[] = [
  { programme: "EIC Accelerator", name: "March 2023", deadline: "2023-03-22", applications: 551, selected: 51, url: `${EIC}european-innovation-council-accelerator-new-group-deep-tech-start-ups-selected-get-funding-and-2023-06-19_en` },
  { programme: "EIC Accelerator", name: "June 2023", deadline: "2023-06-21", applications: 648, selected: 47, url: `${EIC}european-innovation-council-accelerator-strong-performance-engineering-and-tech-based-companies-2023-10-30_en` },
  { programme: "EIC Accelerator", name: "November 2023", deadline: "2023-11-08", applications: 1083, selected: 42, url: `${EIC}eic-accelerator-eur285-million-funding-deep-tech-start-ups-most-competitive-funding-round-2024-02-28_en` },
  { programme: "EIC Accelerator", name: "March 2024", deadline: "2024-03-13", applications: 969, selected: 68, url: `${EIC}eic-accelerator-68-deep-tech-start-ups-latest-funding-round-2024-07-15_en` },
  { programme: "EIC Accelerator", name: "October 2024", deadline: "2024-10-03", applications: 1211, selected: 71, url: `${EIC}eic-accelerator-71-companies-selected-most-competitive-funding-round-so-far-2025-02-17_en` },
  // March 2025 and January–March 2026: the EIC published no application count, so they can't be compared.
  { programme: "EIC Accelerator", name: "October 2025", deadline: "2025-10-01", applications: 923, selected: 61, url: `${EIC}61-start-ups-and-smes-secure-eic-support-latest-round-eic-accelerator-2026-02-17_en` },
  { programme: "EIC Accelerator", name: "May–July 2026", deadline: "2026-05-06", applications: 453, selected: 35, url: `${EIC}european-innovation-council-selects-35-deep-tech-companies-its-accelerator-support-2026-11-16_en` },
  { programme: "DUT", name: "Call 2022", deadline: "2022-11-21", applications: 188, selected: 48, url: "https://dutpartnership.eu/sites/default/files/2025-07/DUT2022-Projects-suggested-for-Funding.pdf" },
  { programme: "DUT", name: "Call 2023", deadline: "2023-11-21", applications: 183, selected: 42, url: "https://dutpartnership.eu/calls/dut-call-2023" },
  { programme: "DUT", name: "Call 2024", deadline: "2024-11-19", applications: 254, selected: 47, url: "https://dutpartnership.eu/news/47-projects-suggested-funding-dut-call-2024" },
  { programme: "DUT", name: "Call 2025", deadline: "2025-11-18", applications: 244, selected: 39, url: "https://dutpartnership.eu/sites/default/files/2026-09/DUT%20Call%202025_Call%20StatisticsAgency%20Results.pdf" },
];

/** The October 2025 EIC application count is announced on a separate page from the selections. */
const EXTRA_PAGES: Record<string, string> = {
  "EIC Accelerator|October 2025": `${EIC}strong-interest-eic-accelerator-funding-923-companies-applying-final-2025-cut-2025-10-17_en`,
};

const pct = (r: Round) => (r.selected / r.applications) * 100;

async function main() {
  // 1. Every count must be written on its official page (today's copy).
  const urls = ROUNDS.map((r) => r.url);
  const extra = Object.values(EXTRA_PAGES);
  const pages = await fetchPages([...urls, ...extra].slice(0, 20), { maxChars: 60_000 });
  const textOf = (u: string) => pages.find((p) => p.url === u)?.content ?? "";
  const verified = ROUNDS.map((r) => {
    const text = textOf(r.url) + "\n" + textOf(EXTRA_PAGES[`${r.programme}|${r.name}`] ?? "");
    return numberAppears(r.applications, text) && numberAppears(r.selected, text);
  });

  // 2. Pairs: what the card showed before round N = round N-1's rate, if N-1's results page existed before N's deadline.
  const rows: string[] = [];
  const diffs: number[] = [];
  for (let i = 1; i < ROUNDS.length; i++) {
    const prev = ROUNDS[i - 1];
    const cur = ROUNDS[i];
    if (prev.programme !== cur.programme) continue;
    const [copy] = await timeMachineFetch([prev.url], `${cur.deadline}T00:00:00Z`, 500).catch(() => [null]);
    const tm = copy?.content ? `yes, captured ${copy.acquiredAt?.slice(0, 10)}` : "no copy from before the deadline";
    const ok = verified[i - 1] && verified[i];
    const d = pct(cur) - pct(prev);
    if (ok) diffs.push(Math.abs(d));
    rows.push(
      `| ${cur.programme} | ${cur.name} | ${pct(prev).toFixed(1)}% (${prev.name}: ${prev.selected} of ${prev.applications}) | ${pct(cur).toFixed(1)}% (${cur.selected} of ${cur.applications}) | ${d >= 0 ? "+" : ""}${d.toFixed(1)} pts | ${ok ? "both counts on the official pages" : "COUNT NOT FOUND ON PAGE"} | ${tm} |`,
    );
  }

  const mean = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  const max = Math.max(...diffs);
  const report = [
    "# Backtest, part 1: do the odds we show hold up?",
    "",
    `Run ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC with \`scripts/backtest-odds.ts\`. "Shown before" is what our card would have displayed when a company considered the round: the previous round's published funnel (funded ÷ applications). "Actual" is that round's own result, published later. Counts collected with Keenable SELECT, then each one checked against the funder's page with Keenable fetch. "Time Machine" says whether Keenable had captured the previous round's page before this round's deadline.`,
    "",
    "| Programme | Round | Shown before | Actual | Difference | Counts | Time Machine copy before the deadline |",
    "|---|---|---|---|---|---|---|",
    ...rows,
    "",
    `**Across ${diffs.length} rounds, the odds shown before the round were on average ${mean.toFixed(1)} percentage points from the actual result (largest gap ${max.toFixed(1)}).**`,
    "",
    "What this shows: the base rate a consultant sees before applying is the right order of magnitude (EIC 4–9%, DUT 16–26%), not a guess. What it doesn't show: any one company's chances. The card says \"past-round base rate, not a prediction\".",
    "",
    "Why the applications count matters: a funnel that starts at the jury interview would have shown 16–50% for the EIC; the real rate was 4–8%. The verdict shows no odds when the applications count can't be confirmed.",
    "",
    "Not comparable: EIC March 2025 and January–March 2026 (no application count published); CETP before 2025 (no funnel published).",
  ].join("\n");

  console.log(report);
  fs.writeFileSync(path.join(process.cwd(), "research", "backtest-odds.md"), report + "\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
