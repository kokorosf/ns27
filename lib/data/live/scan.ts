import * as z from "zod/v4";
import { getDb } from "@/lib/db";
import { fetchPages, search, type SearchResult } from "@/lib/keenable";
import { extractJson } from "@/lib/llm";
import { lookupFinnishCompany } from "@/lib/registry";
import type { CallSummary, CompanyProfile, ScanResponse } from "@/lib/types";
import { numberAppears } from "@/lib/data/verify";
import { KNOWN_CALLS, type KnownCall } from "./known-calls";
import { pastEditions } from "./recurring";

// Live scan: read the company's website, search funders' own pages for open calls,
// and let Claude pick the calls that fit. Free: returns no paid fields.

const ProfileSchema = z.object({
  name: z.string(),
  country: z.string().nullable(),
  stage: z.string().nullable(),
  sector: z.string().nullable(),
  teamSize: z.number().int().nullable(),
  trl: z.number().int().min(1).max(9).nullable(),
  summary: z.string(),
  searchTopics: z.array(z.string()).describe("2-3 short topic phrases a funder would use for this company's field"),
});

const PickSchema = z.object({
  calls: z.array(
    z.object({
      knownId: z.string().nullable().describe("id from the KNOWN CALLS list, or null for a search result"),
      resultNumber: z.number().int().nullable().describe("number of the SEARCH RESULT, or null for a known call"),
      title: z.string(),
      funder: z.string(),
      deadline: z.string().nullable().describe("YYYY-MM-DD, only if the text states it"),
      amountEur: z.number().nullable().describe("maximum grant per applicant in euros, only if stated"),
      fit: z
        .enum(["strong", "possible", "weak"])
        .describe(
          "scope only: strong = the company's field is squarely what the call funds; possible = partly; weak = outside the call's scope. Missing partners, a closed round or other eligibility gaps do not make a fit weak: the paid verdict covers those",
        ),
      fitReason: z.string().describe("one sentence: why this call fits this company"),
    }),
  ),
});

export async function scanCompanyLive(url: string): Promise<ScanResponse> {
  const today0 = new Date().toISOString().slice(0, 10);
  // Start Time Machine lookups for known calls that aren't open now, so they run alongside the scan.
  for (const k of KNOWN_CALLS) if (needsPastEditions(k, today0)) void pastEditions(k);

  const [site] = await fetchPages([url], { maxChars: 12_000 });
  if (!site.content) throw new Error(`Could not read ${url}: ${site.error ?? "empty page"}`);

  const [profile, registry] = await Promise.all([
    extractJson(
    `Read this company website and describe the company. Use only facts the page states; use null when it doesn't say.
Stage is one of: idea, pre-seed, seed, series A, growth, established. TRL is the technology readiness level (1-9) if it can be told from the page.

WEBSITE ${site.finalUrl}
"""
${site.content}
"""`,
      ProfileSchema,
      { effort: "low" },
    ),
    lookupFinnishCompany(url, site.title).catch(() => null),
  ]);
  // The official register settles the country (and the name) when the website doesn't say.
  if (registry) {
    profile.country ??= "Finland";
    if (!profile.name || profile.name.length < 2) profile.name = registry.name;
  }

  const country = profile.country ?? "Europe";
  const topics = profile.searchTopics.slice(0, 3);
  const queries: Array<[string, Parameters<typeof search>[1]]> = [
    ...topics.map((t): [string, Parameters<typeof search>[1]] => [`${t} funding call open SME 2027`, { maxResults: 8 }]),
    [`${topics[0] ?? profile.sector ?? ""} grant call for companies ${country} 2027`, { maxResults: 8 }],
  ];
  if (/finland|suomi/i.test(country)) {
    queries.push([`${topics[0] ?? profile.sector ?? ""} funding call`, { maxResults: 8, site: "businessfinland.fi" }]);
  }
  const settled = await Promise.allSettled(queries.map(([q, o]) => search(q, o)));
  const seen = new Set<string>();
  const results: SearchResult[] = [];
  for (const s of settled) {
    if (s.status !== "fulfilled") continue;
    for (const r of s.value) {
      if (seen.has(r.url) || KNOWN_CALLS.some((k) => k.url === r.url)) continue;
      seen.add(r.url);
      results.push(r);
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const known = KNOWN_CALLS.map(
    (k) => `- id: ${k.id} | ${k.title} | ${k.funder} | deadline: ${k.deadline ?? "see note"} | ${k.summary}${k.note ? ` | NOTE: ${k.note}` : ""}`,
  ).join("\n");
  const found = results
    .slice(0, 30)
    .map((r, i) => `${i + 1}. ${r.title}\n   ${r.url}\n   ${r.snippet.replace(/\s+/g, " ")}`)
    .join("\n");

  const picked = await extractJson(
    `Today is ${today}. Pick the funding calls (at most 6) that this company could realistically apply to. Returning none is a good answer when nothing fits.

COMPANY
${JSON.stringify({ ...profile, searchTopics: undefined })}

KNOWN CALLS (researched; use them only when they fit, never to fill the list)
${known}

SEARCH RESULTS
${found || "(none)"}

Rules:
- Only pick a search result if it is a funder's own page for one specific call that is open or opening, not a news article, an aggregator or a list.
- Skip calls whose deadline has passed, unless the call recurs yearly and the note says when it reopens.
- Copy the deadline and amount only if the known call or the snippet states them; otherwise null. Never guess.
- Only include a call when the company's own field matches the call's scope (for example clean energy, deep tech, the creative industries) and the company isn't plainly excluded (for example a company outside Europe for a European call, or a consumer app for a deep-tech call). Judge fit on scope: missing partners, a closed round or other conditions to check are for the paid verdict, not reasons to leave a call out. Weak fits are dropped.
- Order by fit, best first.`,
    PickSchema,
    { effort: "low" },
  );

  const calls: CallSummary[] = [];
  for (const p of picked.calls) {
    if (p.fit === "weak") continue; // a free list padded with poor fits costs the consultant a credit for nothing
    const k = p.knownId ? KNOWN_CALLS.find((c) => c.id === p.knownId) : undefined;
    const r = !k && p.resultNumber ? results[p.resultNumber - 1] : undefined;
    if (!k && !r) continue; // Claude named something we didn't give it
    const call: CallSummary = k
      ? {
          id: k.id,
          title: k.title,
          funder: k.funder,
          url: k.url,
          deadline: k.deadline,
          amountEur: k.amountEur,
          fitReason: p.fitReason,
          recurring: k.openings
            ? { pastOpenings: k.openings.dates, nextExpected: k.openings.nextExpected, source: { url: k.openings.sourceUrl } }
            : null,
        }
      : {
          id: slug(`${p.funder}-${p.title}`),
          title: p.title,
          funder: p.funder,
          url: r!.url,
          deadline: p.deadline && /^\d{4}-\d{2}-\d{2}$/.test(p.deadline) && p.deadline >= today ? p.deadline : null,
          // Only an amount written in the snippet: it feeds the paid € per hour, so a misread total must not get through.
          amountEur: p.amountEur != null && numberAppears(p.amountEur, r!.snippet) ? p.amountEur : null,
          fitReason: p.fitReason,
          recurring: null,
        };
    if (calls.some((c) => c.id === call.id || c.url === call.url)) continue;
    calls.push(call);
  }

  // "Not open now, expected …": Time Machine first (a sourced copy of an earlier edition), then the researched openings.
  await Promise.all(
    calls.map(async (c) => {
      const k = KNOWN_CALLS.find((x) => x.id === c.id);
      if (c.deadline && c.deadline >= today) return;
      if (k && !needsPastEditions(k, today)) return;
      const tm = await withCap(pastEditions(c), 15_000);
      if (!tm) return;
      // Time Machine finds the editions it happens to have copies of; keep the researched openings too, so CETP still
      // reads "every year since 2022" and the expected date stays the researched one.
      c.recurring = k?.openings
        ? {
            ...tm,
            pastOpenings: [...new Set([...k.openings.dates, ...tm.pastOpenings])].sort(),
            nextExpected: k.openings.nextExpected ?? tm.nextExpected,
          }
        : tm;
    }),
  );

  saveCalls(calls);
  const company: CompanyProfile = {
    url,
    name: profile.name,
    country: profile.country,
    stage: profile.stage,
    sector: profile.sector,
    teamSize: profile.teamSize,
    trl: profile.trl,
    summary: profile.summary,
  };
  const checked = KNOWN_CALLS.length + Math.min(results.length, 30);
  return { company, calls, checked, excluded: Math.max(0, checked - calls.length) };
}

function slug(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

function saveCalls(calls: CallSummary[]): void {
  const db = getDb();
  const stmt = db.prepare(
    `INSERT INTO calls(id, title, funder, url, deadline, amount_eur, summary) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET title=excluded.title, funder=excluded.funder, url=excluded.url,
       deadline=excluded.deadline, amount_eur=excluded.amount_eur, summary=excluded.summary`,
  );
  const owner = db.prepare("SELECT id FROM calls WHERE url = ?");
  for (const c of calls) {
    // An earlier scan may have saved this funder page under another id (ids come from titles). Reuse that id, so the
    // call in this list is the one the verdict route can load; otherwise unlocking it fails and refunds.
    const existing = owner.get(c.url) as { id: string } | undefined;
    if (existing && existing.id !== c.id) c.id = existing.id;
    try {
      stmt.run(c.id, c.title, c.funder, c.url, c.deadline, c.amountEur, c.fitReason);
    } catch {
      // Another id already holds this URL; keep the first.
    }
  }
}

/** Calls that aren't open now and aren't first editions or continuous calls. */
function needsPastEditions(k: KnownCall, today: string): boolean {
  if (k.deadline && k.deadline >= today) return false;
  return !/first edition|continuous call/i.test(k.note ?? "");
}

function withCap<T>(p: Promise<T | null>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))]);
}
