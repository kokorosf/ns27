// Backtest on a second funder: EIT Urban Mobility, SME Market Expansion Open Call 2026 (deadline 1 December 2025,
// winners announced 8 April 2026). Every page is read with Keenable Time Machine as captured on 20 November 2025.
//
//   npx tsx --env-file=.env.local scripts/backtest-eit.ts
//
// Positives: the 11 SMEs awarded in the 2026 round. Negatives: the 15 SMEs awarded in the 2025 round (the call
// excludes previous winners), large mobility companies (not SMEs) and US companies (not in the EU or associated
// countries). Writes research/backtest-eit-2026.md.

process.env.DB_PATH ??= "data/scripts.db";

import fs from "node:fs";
import path from "node:path";
import { verdictSummary } from "@/lib/data/score";
import { buildVerdictLive } from "@/lib/data/live/verdict";
import { getDb } from "@/lib/db";
import type { Verdict } from "@/lib/types";

const AS_OF = "2025-11-20T00:00:00Z";
const CALL = {
  id: "eit-um-sme-2026",
  title: "SME Market Expansion Open Call 2026",
  funder: "EIT Urban Mobility",
  url: "https://eiturbanmobility.eu/call-for-proposals/sme-market-expansion-open-call-2026",
};
const SOURCES = {
  rulesUrls: [CALL.url, "https://marketplace.eiturbanmobility.eu/opportunities/sme-market-expansion-open-call-2026"],
  resultsUrls: ["https://eiturbanmobility.eu/2025-sme-market-expansion-call-winners"],
  winnersUrls: ["https://eiturbanmobility.eu/2025-sme-market-expansion-call-winners"],
  roundLabel: "SME Market Expansion Call 2025 (winners announced April 2025)",
  roundYear: 2025,
};

type Group = "2026 winner" | "2025 winner (excluded)" | "large company" | "outside the EU";
const CASES: { name: string; url: string; group: Group }[] = [
  ...[
    ["Streetco / ARTIL (FR)", "https://street-co.com/en/"],
    ["Aviant (NO)", "https://www.aviant.no/"],
    ["EYYA (UK)", "https://eyya.com/"],
    ["Healthy Cities (ES)", "https://healthy-cities.com/"],
    ["HYBA (IT)", "https://www.hyba.eu/"],
    ["OpenMove (IT)", "https://openmove.com/"],
    ["CautCurier (RO)", "https://cautcurier.ro/"],
    ["Telraam (BE)", "https://telraam.net/"],
    ["Tictactrip (FR)", "https://www.tictactrip.eu/"],
    ["V-Locker (CH)", "https://www.v-locker.ch/"],
    ["Replan (DE)", "https://replan.city/"],
  ].map(([name, url]) => ({ name, url, group: "2026 winner" as Group })),
  ...[
    ["Bikekey", "https://www.bikekey.com/"],
    ["INVAMAR", "https://www.invamar.com/"],
    ["ARXAX", "https://arxax.com/"],
    ["Emissium Labs", "https://www.emissium.io/"],
    ["Hydros Power", "https://hydros-pwr.com/"],
    ["Tiler", "https://www.tilercharge.com/"],
    ["Waymap", "https://www.waymapnav.com/"],
    ["Fluctuo", "https://fluctuo.com/"],
    ["Urbanivation", "https://urbanivation.com/"],
    ["Bruntor", "https://bruntor.com/"],
    ["Mooevo", "https://mooevo.com/"],
    ["Bikademy", "https://bikademy.com/"],
    ["Naviblind", "https://naviblind.com/"],
    ["Transcality", "https://transcality.com/"],
  ].map(([name, url]) => ({ name, url, group: "2025 winner (excluded)" as Group })),
  { name: "Bolt (EE)", url: "https://bolt.eu/", group: "large company" },
  { name: "Alstom (FR)", url: "https://www.alstom.com/", group: "large company" },
  { name: "Lyft (US)", url: "https://www.lyft.com/", group: "outside the EU" },
  { name: "Lime (US)", url: "https://www.li.me/", group: "outside the EU" },
];

async function main() {
  // The call isn't one of our researched calls, so register it for this run.
  getDb()
    .prepare("INSERT OR REPLACE INTO calls(id, title, funder, url, deadline, amount_eur, summary) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(CALL.id, CALL.title, CALL.funder, CALL.url, "2025-12-01", 60_000, "EIT Urban Mobility, mono-beneficiary SME call");

  const pages = new Map<string, string | null>();
  const results: { c: (typeof CASES)[number]; v?: Verdict; error?: string }[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (next < CASES.length) {
        const c = CASES[next++];
        try {
          const v = await buildVerdictLive(CALL.id, c.url, {
            asOf: AS_OF,
            sources: SOURCES,
            onPages: (ps) => ps.filter((p) => p.used).forEach((p) => pages.set(p.url, p.capturedAt)),
          });
          results.push({ c, v });
        } catch (err) {
          results.push({ c, error: err instanceof Error ? err.message : String(err) });
        }
      }
    }),
  );
  results.sort((a, b) => CASES.indexOf(a.c) - CASES.indexOf(b.c));

  const rows = results.map(({ c, v, error }) => {
    if (!v) return `| ${c.name} | ${c.group} | skipped: ${error?.slice(0, 60)} | |`;
    const blocker = v.rules.find((r) => r.status === "fail");
    return `| ${c.name} | ${c.group} | ${verdictSummary(v.rules).label} | ${blocker ? blocker.text.replace(/\|/g, "/") : ""} |`;
  });
  const tally = (g: Group) => {
    const vs = results.filter((r) => r.c.group === g && r.v).map((r) => verdictSummary(r.v!.rules));
    return `${vs.filter((x) => x.blockers > 0).length} of ${vs.length} blocked`;
  };
  const odds = results.find((r) => r.v?.odds)?.v?.odds;
  const captured = [...pages.values()].filter(Boolean).sort();
  const after = [...pages.values()].filter((at) => !at || at > AS_OF).length;

  const report = [
    "# Backtest on a second funder: EIT Urban Mobility SME Market Expansion 2026",
    "",
    `Run ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC with \`scripts/backtest-eit.ts\`. Every page was read with Keenable Time Machine as captured on ${AS_OF.slice(0, 10)}, before the call closed on 1 December 2025. Winners were announced on 8 April 2026.`,
    "",
    `- **2026 winners:** ${tally("2026 winner")} (should be 0).`,
    `- **2025 winners, which the call excludes:** ${tally("2025 winner (excluded)")}.`,
    `- **Large companies:** ${tally("large company")}. **Outside the EU:** ${tally("outside the EU")}.`,
    `- **Odds shown:** ${odds ? `${odds.stages.map((s) => `${s.label} ${s.count}`).join(" → ")} (${(odds.successRate * 100).toFixed(0)}%), ${odds.round}` : "none"}.`,
    `- **No leak:** ${pages.size} pages read, latest capture ${captured[captured.length - 1]?.slice(0, 10) ?? "none"}, ${after} captured after ${AS_OF.slice(0, 10)}.`,
    "",
    "| Company | Group | What the card says | Blocking rule |",
    "|---|---|---|---|",
    ...rows,
  ].join("\n");
  console.log(report);
  fs.writeFileSync(path.join(process.cwd(), "research", "backtest-eit-2026.md"), report + "\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
