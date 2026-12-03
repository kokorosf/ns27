// Runs the live scan and live verdicts for the demo company and saves them to data/cache/,
// so DEMO_OFFLINE=1 can replay the demo without wifi or APIs.
//
//   npm run cache:demo -- https://sample-company.example [callId ...]
//
// With no call ids it caches a verdict for every call the scan returns.
// Needs KEENABLE_API_KEY and ANTHROPIC_API_KEY in .env.local.

import fs from "node:fs";
// Scripts never share the running app's database (two writers corrupted its connection once).
process.env.DB_PATH ??= "data/scripts.db";
import path from "node:path";
import { buildVerdictLive } from "@/lib/data/live/verdict";
import { scanCompanyLive } from "@/lib/data/live/scan";
import { isVerified } from "@/lib/data/score";

async function main() {
  const [companyUrl, ...callIds] = process.argv.slice(2).filter((a) => a !== "--");
  const url = companyUrl || process.env.SAMPLE_COMPANY_URL;
  if (!url) throw new Error("Pass the company URL, or set SAMPLE_COMPANY_URL in .env.local");

  const dir = path.join(process.cwd(), "data", "cache");
  fs.mkdirSync(dir, { recursive: true });

  let t = Date.now();
  const scan = await scanCompanyLive(url);
  // Never replace a good demo cache with a worse one: the scan must still list every call asked for.
  const missing = callIds.filter((id) => !scan.calls.some((c) => c.id === id));
  if (missing.length > 0) throw new Error(`The scan left out ${missing.join(", ")}; data/cache/ was not changed. Run it again.`);
  fs.writeFileSync(path.join(dir, "scan.json"), JSON.stringify(scan, null, 2));
  console.log(`scan: ${scan.company.name}, ${scan.calls.length} calls in ${((Date.now() - t) / 1000).toFixed(1)}s`);
  for (const c of scan.calls) console.log(`  - ${c.id}: ${c.title} (${c.funder}) deadline ${c.deadline ?? "?"}`);

  const ids = callIds.length > 0 ? callIds : scan.calls.map((c) => c.id);
  for (const id of ids) {
    t = Date.now();
    try {
      const v = await buildVerdictLive(id, url);
      // An unverified verdict would be refunded offline: keep the cached one instead.
      if (isVerified(v)) fs.writeFileSync(path.join(dir, `verdict-${id}.json`), JSON.stringify(v, null, 2));
      else console.warn(`verdict ${id} is not verified; kept the cached copy`);
      const secs = ((Date.now() - t) / 1000).toFixed(1);
      console.log(`verdict ${id}: ${v.recommendation}, ${v.rules.length} rules, odds ${v.odds ? v.odds.stages.map((s) => s.count).join("→") : "none"}, ${v.winners.length} winners, verified=${isVerified(v)} (${secs}s)`);
      console.log(`  ${v.headline}`);
    } catch (err) {
      console.error(`verdict ${id} failed:`, err instanceof Error ? err.message : err);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
