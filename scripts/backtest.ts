// Backtest: would our verdict have said "go" before the decision was public?
// Every page (company site, call pages, previous round's results) is read with Keenable Time Machine
// as captured on AS_OF, so the answer can't leak in.
//
//   npx tsx --env-file=.env.local scripts/backtest.ts
//
// Positives: winners of the EIC Accelerator May–July 2026 cut-offs (announced 16 November 2026),
// checked as of 15 April 2026, before the 6 May cut-off. Applicants who lost are not published,
// so the negatives are companies that should not qualify: large companies, a company outside the
// EU and associated countries, and a services firm with no deep-tech product.

import fs from "node:fs";
// Scripts never share the running app's database (two writers corrupted its connection once).
process.env.DB_PATH ??= "data/scripts.db";
import path from "node:path";
import { buildVerdictLive } from "@/lib/data/live/verdict";
import type { Verdict } from "@/lib/types";
import { verdictSummary } from "@/lib/data/score";

const AS_OF = "2026-04-15T00:00:00Z";

// The EIC pages as they stood in April 2026: the Accelerator page, and the previous round's results
// (October 2025 cut-off: 923 full applications; 61 selected, announced 17 February 2026).
const SOURCES = {
  rulesUrls: ["https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en", "https://eic.ec.europa.eu/eic-2026-work-programme_en"],
  resultsUrls: [
    "https://eic.ec.europa.eu/news/strong-interest-eic-accelerator-funding-923-companies-applying-final-2025-cut-2025-10-17_en",
    "https://eic.ec.europa.eu/news/61-start-ups-and-smes-secure-eic-support-latest-round-eic-accelerator-2026-02-17_en",
  ],
  winnersUrls: ["https://eic.ec.europa.eu/news/61-start-ups-and-smes-secure-eic-support-latest-round-eic-accelerator-2026-02-17_en"],
  roundLabel: "October 2025 cut-off (results 17 February 2026)",
  roundYear: 2026,
};

interface Case { name: string; url: string; group: "winner" | "should not qualify"; why: string }

// All 31 winners of the May–July 2026 cut-offs with a website in the EIC's list (the four rows with a wrong
// website in the official PDF are left out), plus companies that cannot qualify.
const CASES: Case[] = [
  { name: "rheavita.com (Belgium)", url: "https://www.rheavita.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "neumirna.com (Denmark)", url: "https://www.neumirna.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "nordicsaltcycle.io (Denmark)", url: "https://nordicsaltcycle.io/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "carbonaide.com (Finland)", url: "https://carbonaide.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "deess.eu (France)", url: "https://www.deess.eu/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "surge.care (France)", url: "https://www.surge.care/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "theremia.health (France)", url: "https://www.theremia.health/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "univity.global (France)", url: "https://www.univity.global/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "greenlyte.tech (Germany)", url: "https://www.greenlyte.tech/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "pulsetrain.com (Germany)", url: "https://www.pulsetrain.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "silorix.de (Germany)", url: "https://silorix.de/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "copprint.com (Israel)", url: "https://www.copprint.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "pangeabiomed.com (Israel)", url: "https://www.pangeabiomed.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "identifai.net (Italy)", url: "https://identifai.net/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "planckian.co (Italy)", url: "https://www.planckian.co/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "plantvoice.it (Italy)", url: "https://www.plantvoice.it/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "cellboxlabs.com (Latvia)", url: "https://www.cellboxlabs.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "cysec.com (Luxembourg)", url: "https://www.cysec.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "back-to-battery.nl (Netherlands)", url: "https://www.back-to-battery.nl/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "leyden-jar.com (Netherlands)", url: "https://www.leyden-jar.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "knncellulose.nl (Netherlands)", url: "https://www.knncellulose.nl/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "ecobean.pl (Poland)", url: "https://www.ecobean.pl/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "seamoretech.com (Portugal)", url: "https://www.seamoretech.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "atcrystals.com (Slovakia)", url: "https://atcrystals.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "matteco.com (Spain)", url: "https://matteco.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "alixlabs.com (Sweden)", url: "https://www.alixlabs.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "asgardthx.com (Sweden)", url: "https://www.asgardthx.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "modvion.com (Sweden)", url: "https://www.modvion.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "oxyle.ch (Switzerland)", url: "https://www.oxyle.ch/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "unbound-potential.com (Switzerland)", url: "https://unbound-potential.com/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "crobio.co.uk (United Kingdom)", url: "https://www.crobio.co.uk/", group: "winner", why: "selected 16 Nov 2026" },
  { name: "Fortum (FI)", url: "https://www.fortum.com/", group: "should not qualify", why: "large listed utility, not an SME" },
  { name: "Wärtsilä (FI)", url: "https://www.wartsila.com/", group: "should not qualify", why: "large listed company, not an SME" },
  { name: "Nokia (FI)", url: "https://www.nokia.com/", group: "should not qualify", why: "large listed company, not an SME" },
  { name: "Kone (FI)", url: "https://www.kone.com/", group: "should not qualify", why: "large listed company, not an SME" },
  { name: "Neste (FI)", url: "https://www.neste.com/", group: "should not qualify", why: "large listed company, not an SME" },
  { name: "Vestas (DK)", url: "https://www.vestas.com/", group: "should not qualify", why: "large listed company, not an SME" },
  { name: "Siemens Energy (DE)", url: "https://www.siemens-energy.com/", group: "should not qualify", why: "large listed company, not an SME" },
  { name: "Form Energy (US)", url: "https://formenergy.com/", group: "should not qualify", why: "US company, not established in the EU or an associated country" },
  { name: "Redwood Materials (US)", url: "https://www.redwoodmaterials.com/", group: "should not qualify", why: "US company, not established in the EU or an associated country" },
  { name: "Commonwealth Fusion Systems (US)", url: "https://cfs.energy/", group: "should not qualify", why: "US company, not established in the EU or an associated country" },
  { name: "Twelve (US)", url: "https://www.twelve.co/", group: "should not qualify", why: "US company, not established in the EU or an associated country" },
  { name: "Futurice (FI)", url: "https://www.futurice.com/", group: "should not qualify", why: "large digital services consultancy, no deep-tech product" },
  { name: "Reaktor (FI)", url: "https://www.reaktor.com/", group: "should not qualify", why: "large digital services consultancy, no deep-tech product" },
  { name: "Accenture (IE)", url: "https://www.accenture.com/", group: "should not qualify", why: "global consultancy, not an SME" },
];

// Every page any verdict read, with its Time Machine capture date: the no-leak proof.
const PAGES = new Map<string, string | null>();

async function runCase(c: Case): Promise<{ c: Case; v?: Verdict; error?: string; secs: number }> {
  const t = Date.now();
  try {
    const v = await buildVerdictLive("eic-accelerator", c.url, {
      asOf: AS_OF,
      sources: SOURCES,
      onPages: (pages) => pages.filter((p) => p.used).forEach((p) => PAGES.set(p.url, p.capturedAt)),
    });
    return { c, v, secs: (Date.now() - t) / 1000 };
  } catch (err) {
    return { c, error: err instanceof Error ? err.message : String(err), secs: (Date.now() - t) / 1000 };
  }
}

async function pool<T, R>(items: T[], n: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

async function main() {
  const results = await pool(CASES, 6, runCase);

  const lines: string[] = [
    `# Backtest: EIC Accelerator, as of ${AS_OF.slice(0, 10)}`,
    "",
    "Every page read with Keenable Time Machine as captured on that date. Positives: winners announced 16 November 2026.",
    "Negatives: companies that should not qualify (losing applicants are not published).",
    "",
    "| Company | Group | Verdict | Pass / fail / unclear | Deciding rule | Odds shown | Time |",
    "|---|---|---|---|---|---|---|",
  ];
  for (const { c, v, error, secs } of results) {
    if (!v) {
      lines.push(`| ${c.name} | ${c.group} | error: ${error?.slice(0, 80)} | | | | ${secs.toFixed(0)} s |`);
      continue;
    }
    const n = (s: string) => v.rules.filter((r) => r.status === s).length;
    const decisive = v.rules.find((r) => r.status === "fail") ?? v.rules.find((r) => r.status === "unclear");
    const odds = v.odds ? v.odds.stages.map((s) => s.count).join(" → ") : "none";
    lines.push(
      `| ${c.name} | ${c.group} | ${verdictSummary(v.rules).label} | ${n("pass")} / ${n("fail")} / ${n("unclear")} | ${decisive ? `${decisive.status}: ${decisive.text}` : "all pass"} | ${odds} | ${secs.toFixed(0)} s |`,
    );
  }

  const winners = results.filter((r) => r.c.group === "winner" && r.v);
  const negatives = results.filter((r) => r.c.group !== "winner" && r.v);
  const winnersGo = winners.filter((r) => r.v!.recommendation !== "dont_apply").length;
  const negativesStopped = negatives.filter((r) => r.v!.recommendation === "dont_apply").length;
  const kinds = (rs: typeof results) => {
    const vs = rs.map((r) => verdictSummary(r.v!.rules));
    return `${vs.filter((x) => x.blockers > 0).length} blocked, ${vs.filter((x) => x.blockers === 0 && x.openConditions === 0).length} eligible if facts check out, ${vs.filter((x) => x.blockers === 0 && x.openConditions > 0).length} with open conditions`;
  };
  lines.push(
    "",
    `**Winners:** ${kinds(winners)}. **Should not qualify:** ${kinds(negatives)}.`,
    "",
    `**Winners not stopped (apply or apply with fixes): ${winnersGo} of ${winners.length}.**`,
    `**Should-not-qualify companies stopped (don't apply): ${negativesStopped} of ${negatives.length}.**`,
  );

  // No-leak proof: every page read was captured before AS_OF.
  const captured = [...PAGES.entries()].sort((a, b) => (b[1] ?? "").localeCompare(a[1] ?? ""));
  const after = captured.filter(([, at]) => !at || at > AS_OF);
  lines.push(
    "",
    "## No-leak check",
    "",
    `Every page the verdicts read came from Keenable Time Machine as captured on or before ${AS_OF.slice(0, 10)}. Pages read: ${captured.length}. Latest capture: ${captured[0]?.[1]?.slice(0, 10) ?? "none"}. Captured after ${AS_OF.slice(0, 10)} or undated: **${after.length}**.`,
    "",
    "| Latest captures | Captured |",
    "|---|---|",
    ...captured.slice(0, 8).map(([u, at]) => `| ${u} | ${at?.slice(0, 10) ?? "undated"} |`),
  );

  const report = lines.join("\n");
  console.log(report);
  const dir = path.join(process.cwd(), "research");
  fs.writeFileSync(path.join(dir, "backtest-eic-2026.md"), report + "\n");
  fs.writeFileSync(
    path.join(process.cwd(), "data", "backtest-eic-2026.json"),
    JSON.stringify(results.map(({ c, v, error, secs }) => ({ case: c, verdict: v ?? null, error: error ?? null, secs })), null, 2),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
