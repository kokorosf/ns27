// Profiles a call's past winners from their own pages with Keenable SELECT and saves the table to
// data/winners/<callId>.json, which the verdict reads (lib/data/live/winners-table.ts).
//
//   npx tsx --env-file=.env.local scripts/winners-table.ts eic-challenge-smart-cities
//   npx tsx --env-file=.env.local scripts/winners-table.ts cetp
//
// One SELECT query fetches every page and extracts the fields with verbatim evidence; a second
// projects each row as one JSON string so it can be parsed reliably. About $0.10 per query.

import fs from "node:fs";
import path from "node:path";
import { select } from "@/lib/keenable";
import { KNOWN_CALLS } from "@/lib/data/live/known-calls";
import type { WinnerProfile } from "@/lib/data/live/winners-table";

interface Input { url: string; country: string | null; isCompanySite: boolean }

const EIC_IDS = ["eic-challenge-smart-cities", "eic-accelerator"];

/** 2026 EIC Accelerator winners (May–July cut-offs): website + country from the official PDF's text. */
function eicWinners(): Input[] {
  const src = fs.readFileSync(path.join(process.cwd(), "research", "eic-accelerator-winners-2026-nov.md"), "utf8");
  const block = src.slice(src.indexOf("```"));
  const countries =
    "Belgium|Denmark|Finland|France|Germany|Israel|Italy|Latvia|Luxembourg|Netherlands|Poland|Portugal|Slovakia|Spain|Sweden|Switzerland|United Kingdom";
  const re = new RegExp(`((?:https?://)?(?:www\\.)?[a-z0-9.-]+\\.[a-z]{2,}\\S*)\\s+(${countries})\\s*$`, "i");
  const seen = new Set<string>();
  const out: Input[] = [];
  for (const line of block.split("\n")) {
    const m = line.trim().match(re);
    if (!m || m[1].includes("consumers-protection")) continue;
    const url = (m[1].startsWith("http") ? m[1] : `https://${m[1]}`).replace(/\/?$/, "/");
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (seen.has(host)) continue;
    seen.add(host);
    out.push({ url, country: m[2], isCompanySite: true });
  }
  return out;
}

/** CETP: the funded district-heating project pages and Utilifeed's blog post (not the Vinnova record). */
function cetpWinners(): Input[] {
  const k = KNOWN_CALLS.find((c) => c.id === "cetp");
  if (!k) throw new Error("cetp is not in known-calls.ts");
  return k.winnersUrls.filter((u) => !u.includes("vinnova.se")).map((url) => ({ url, country: null, isCompanySite: false }));
}

const sqlString = (s: string) => `'${s.replace(/'/g, "''")}'`;

/** Parses the rows of a one-column result whose values are JSON strings (rows[N]{j}: then one quoted value per line). */
function parseJsonRows(text: string): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  const start = text.search(/rows\[\d+\]\{j\}:/);
  if (start < 0) return out;
  for (const line of text.slice(start).split("\n").slice(1)) {
    const t = line.trim();
    if (!t.startsWith('"')) {
      if (t && !t.startsWith("notes")) continue;
      if (t.startsWith("notes")) break;
      continue;
    }
    try {
      const inner = JSON.parse(t) as string;
      out.push(JSON.parse(inner) as Record<string, unknown>);
    } catch {
      // a row that didn't parse is skipped, not guessed
    }
  }
  return out;
}

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

/** Evidence quotes worth showing: real sentences, not headings or menu items. */
function goodQuotes(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((q): q is string => typeof q === "string")
    .map((q) => q.replace(/^[#>\-*\s]+/, "").trim())
    .filter((q) => q.length >= 25 && !/^\[.*\]\(.*\)$/.test(q))
    .slice(0, 2);
}

async function profile(inputs: Input[], companies: boolean): Promise<WinnerProfile[]> {
  const urls = inputs.map((i) => sqlString(i.url)).join(", ");
  const scope = companies
    ? "the company that runs this website"
    : "the funded research and innovation project described on this page";
  const fields = companies
    ? `company := 'the company''s own name as written on the page',
       product := 'what the company sells or develops, one short phrase',
       customers := 'the kind of customers or users it serves',
       stage := 'how far it has come: pilots, first customers, production, revenue or funding stage, as stated',
       country := 'country where the company is based'`
    : `company := 'the project''s acronym or short name, and the company named on the page if any',
       product := 'what the project develops, one short phrase',
       customers := 'who the result is for: utilities, cities, industry',
       stage := 'project status and partners: lead organisation, partner countries, budget, years, as stated',
       country := 'country of the lead organisation'`;

  const q1 = `SELECT url, SEM_EXTRACT(content, ${sqlString(scope)}, ${fields}, evidence := 'per_field') AS p FROM WEB_FETCH(${urls})`;
  const t1 = await select(q1, false);
  const id = t1.match(/result_set_id: (\w+)/)?.[1];
  if (!id) throw new Error(`SELECT returned no result set: ${t1.slice(0, 300)}`);

  const q2 = `SELECT to_json(struct_pack(
      url := url, company := p.company, product := p.product, customers := p.customers, stage := p.stage, country := p.country,
      company_ev := p.company_evidence, product_ev := p.product_evidence, customers_ev := p.customers_evidence, stage_ev := p.stage_evidence
    )) AS j FROM ${id} WHERE p IS NOT NULL`;
  const rows = parseJsonRows(await select(q2, false));

  const host = (u: string) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      return "";
    }
  };
  const byUrl = new Map(inputs.map((i) => [i.url, i]));
  const out: WinnerProfile[] = [];
  for (const r of rows) {
    const url = str(r.url);
    if (!url) continue;
    // SELECT reports the fetched (possibly redirected) address: match on the host without "www.".
    const input = byUrl.get(url) ?? inputs.find((i) => host(i.url) === host(url));
    const company = str(r.company) ?? host(url);
    const evidence: WinnerProfile["evidence"] = [];
    for (const field of ["product", "customers", "stage"] as const) {
      for (const quote of goodQuotes(r[`${field}_ev`])) evidence.push({ field, quote });
    }
    out.push({
      company,
      country: input?.country ?? str(r.country),
      website: input?.isCompanySite ? input.url : null,
      product: str(r.product),
      customers: str(r.customers),
      stage: str(r.stage),
      evidence,
      sourceUrl: input?.url ?? url,
    });
  }
  return out;
}

async function main() {
  const callId = process.argv.slice(2).find((a) => a !== "--");
  if (!callId) throw new Error("Pass a call id, e.g. eic-challenge-smart-cities or cetp");

  const isEic = EIC_IDS.includes(callId);
  const inputs = isEic ? eicWinners() : callId === "cetp" ? cetpWinners() : null;
  if (!inputs) throw new Error(`No winners list for ${callId}. Supported: ${[...EIC_IDS, "cetp"].join(", ")}`);

  const t = Date.now();
  const table = await profile(inputs, isEic);
  const dir = path.join(process.cwd(), "data", "winners");
  fs.mkdirSync(dir, { recursive: true });
  for (const id of isEic ? EIC_IDS : [callId]) {
    fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(table, null, 2) + "\n");
  }
  console.log(`${callId}: ${table.length} of ${inputs.length} winners profiled in ${((Date.now() - t) / 1000).toFixed(0)} s`);
  if (table[0]) console.log(JSON.stringify(table[0], null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
