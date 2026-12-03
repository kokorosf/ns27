// Accuracy audit: are the rule calls on the cached demo verdicts right?
//   npx tsx --env-file=.env.local scripts/audit-rules.ts
//
// Two independent checks per rule:
//   1. Quote: re-fetch the funder's page now and check the quoted words are on it (Keenable fetch).
//   2. Status: a different model (claude-opus-5-5; the verdicts were made with claude-sonnet-5-5) reads the company's
//      website and the rule, and says whether pass / fail / unclear is right on that evidence.
// Writes research/audit-rules.md.

process.env.DB_PATH ??= "data/scripts.db";

import fs from "node:fs";
import path from "node:path";
import * as z from "zod/v4";
import { quoteAppears } from "@/lib/data/verify";
import { fetchPages } from "@/lib/keenable";
import { extractJson } from "@/lib/llm";
import type { Verdict } from "@/lib/types";

const JUDGE_MODEL = "claude-opus-5-5";
const COMPANY = "https://kokorosf.github.io/kaukovahti/";

const JudgeSchema = z.object({
  judgements: z.array(
    z.object({
      rule: z.number().int().describe("RULE number"),
      verdict: z.enum(["correct", "should_be_pass", "should_be_fail", "should_be_unclear"]),
      reason: z.string().describe("one sentence"),
    }),
  ),
});

async function main() {
  const dir = path.join(process.cwd(), "data", "cache");
  const verdicts = fs
    .readdirSync(dir)
    .filter((f) => f.startsWith("verdict-") && f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Verdict);

  // The company's own pages, as the judge's only evidence about the company.
  const [site] = await fetchPages([COMPANY], { maxChars: 20_000 });

  // 1. Quotes: one fetch per distinct source page.
  const sourceUrls = [...new Set(verdicts.flatMap((v) => v.rules.map((r) => r.source.url)))];
  const pages = await fetchPages(sourceUrls.slice(0, 20), { maxChars: 60_000 });
  const pageText = new Map(pages.map((p) => [p.url, p.content]));

  // 2. Status: one judge call per verdict.
  process.env.ANTHROPIC_MODEL = JUDGE_MODEL;
  const rows: string[] = [];
  let quotesOk = 0;
  let statusOk = 0;
  let total = 0;
  for (const v of verdicts) {
    const listed = v.rules
      .map((r, i) => `RULE ${i + 1}: ${r.text}\n  funder's words: "${r.source.quote ?? ""}"\n  status given: ${r.status}\n  reason given: ${r.why}`)
      .join("\n\n");
    const judged = await extractJson(
      `You audit a grant-screening tool. For each RULE, decide whether the status given (pass, fail or unclear) is right for this company, using only the company's website below. pass = the website shows the company meets it; fail = the website shows it doesn't (or a mandatory requirement is plainly missing); unclear = the website doesn't say.

COMPANY WEBSITE ${site.finalUrl}
"""
${site.content}
"""

CALL: ${v.callId}
${listed}`,
      JudgeSchema,
      { effort: "medium", timeoutMs: 120_000 },
    );
    v.rules.forEach((r, i) => {
      total++;
      const q = r.source.quote ? quoteAppears(r.source.quote, pageText.get(r.source.url) ?? "") : false;
      if (q) quotesOk++;
      const j = judged.judgements.find((x) => x.rule === i + 1);
      const ok = j?.verdict === "correct";
      if (ok) statusOk++;
      rows.push(
        `| ${v.callId} | ${r.text.replace(/\|/g, "/")} | ${r.status} | ${q ? "yes" : "**no**"} | ${j ? (ok ? "correct" : `**${j.verdict.replace("should_be_", "should be ")}**: ${j.reason.replace(/\|/g, "/")}`) : "not judged"} |`,
      );
    });
  }

  const report = [
    "# Accuracy audit: rule calls on the demo verdicts",
    "",
    `Run ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC with \`scripts/audit-rules.ts\` on the ${verdicts.length} cached verdicts for Kaukovahti (${total} rules).`,
    "",
    `- **Quotes:** ${quotesOk} of ${total} quoted rules are word for word on the funder's page today (independent re-fetch with Keenable).`,
    `- **Status:** an independent model (${JUDGE_MODEL}; the verdicts were made with claude-sonnet-5-5), reading the company's website, agreed with **${statusOk} of ${total}** pass / fail / unclear calls.`,
    "",
    "| Call | Rule | Status | Quote on page now | Independent judge |",
    "|---|---|---|---|---|",
    ...rows,
    "",
    "The judge is another model, not a person: disagreements are listed so a person can decide. Spot-check a few rows by hand before quoting the number.",
  ].join("\n");
  console.log(report);
  fs.writeFileSync(path.join(process.cwd(), "research", "audit-rules.md"), report + "\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
