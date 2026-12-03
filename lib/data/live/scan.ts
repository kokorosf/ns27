import * as z from "zod/v4";
import { getDb } from "@/lib/db";
import { asOfInstant, withAsOf } from "@/lib/as-of";
import { PublicError } from "@/lib/errors";
import { fetchPages, search, timeMachineFetch, timeMachineSearch, timeMachineVersions, type SearchResult } from "@/lib/keenable";
import { extractJson } from "@/lib/llm";
import { lookupFinnishCompany } from "@/lib/registry";
import type { CallSummary, CompanyProfile, ScanResponse } from "@/lib/types";
import { normalizeForMatch, numberAppears } from "@/lib/data/verify";
import { KNOWN_CALLS, type KnownCall } from "./known-calls";
import { pastEditions } from "./recurring";
import { registriesFor } from "./registries";
import { aboutLinks } from "./verdict";

// Live scan: read the company's website (Keenable), search with Keenable every official grant registry for the
// company's country, the funders most likely to fund it and the open web, and let Claude pick the calls that fit.
// Free: returns no paid fields.

const ProfileSchema = z.object({
  name: z.string(),
  country: z.string().nullable(),
  stage: z.string().nullable(),
  sector: z.string().nullable(),
  teamSize: z.number().int().nullable(),
  trl: z.number().int().min(1).max(9).nullable(),
  summary: z
    .string()
    .describe(
      "at most 2 short sentences: what the company makes and for whom, as a grant consultant would note it. No customer stories, client names, metrics or marketing claims. Describe the company, never the page: don't say what the page shows or doesn't say",
    ),
  searchTopics: z.array(z.string()).describe("2-3 short topic phrases a funder would use for this company's field"),
  localTopics: z
    .array(z.string())
    .describe("the same topic phrases in the official language of the company's country; empty if that language is English or the country is unknown"),
  funders: z
    .array(
      z.object({
        name: z.string(),
        domain: z.string().describe("the funder's own website domain, e.g. sbir.gov, ukri.org, businessfinland.fi, eic.ec.europa.eu"),
      }),
    )
    .describe(
      "4-6 public funders most likely to fund this kind of company where it is based: national innovation or research agencies, regional development bodies, energy or health ministries' programmes, supranational programmes that cover the country (e.g. EU programmes in Europe), large foundations. Real funders only",
    ),
  grantTypes: z
    .array(z.string())
    .describe("2-3 kinds of public funding this company could use, in plain words: e.g. R&D grant, export or internationalisation grant, green investment subsidy, pilot or demonstration funding, hiring or training subsidy"),
});

const PickSchema = z.object({
  calls: z.array(
    z.object({
      knownId: z.string().nullable().describe("id from the KNOWN CALLS list, or null for a search result"),
      resultNumber: z.number().int().nullable().describe("number of the SEARCH RESULT, or null for a known call"),
      title: z
        .string()
        .describe(
          "the call's or programme's own name, so it can be understood on its own: if the page heading is generic ('Project grants', 'Funding', 'Open call'), include the funder or programme name, e.g. 'Startup Foundation project grants'",
        ),
      funder: z
        .string()
        .describe("the funder's official name as on its own website; if that isn't English, give both, e.g. 'Startup Foundation (Startup-säätiö)'"),
      openAllYear: z.boolean().describe("true if the call takes applications all year round with no deadline (continuous)"),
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

// Search results Claude sees when picking (registry results come first in the list).
const MAX_RESULTS = 60;

interface Page { content: string | null; finalUrl: string; title: string | null; error: string | null }

/**
 * opts.asOf (YYYY-MM-DD) runs the Time Machine: the website, the registries and the funders' pages are read only from
 * Keenable's copies captured before that day, "today" in the prompts is that day, and the researched calls (which hold
 * today's knowledge: this year's deadlines, rules, winners) are left out. The company's address comes back with
 * #as-of=… (lib/as-of.ts), so its page, unlocks and verdicts stay apart from today's.
 */
export async function scanCompanyLive(url: string, opts: { asOf?: string } = {}): Promise<ScanResponse> {
  const at = opts.asOf ? asOfInstant(opts.asOf) : null;
  const knownCalls = at ? [] : KNOWN_CALLS;
  const today0 = opts.asOf ?? new Date().toISOString().slice(0, 10);
  // Start Time Machine lookups for known calls that aren't open now, so they run alongside the scan.
  for (const k of knownCalls) if (needsPastEditions(k, today0)) void pastEditions(k);

  const read = async (urls: string[], maxChars: number): Promise<Page[]> =>
    at
      ? (await timeMachineFetch(urls, at, maxChars)).map((p) => ({
          content: p.content,
          finalUrl: p.url,
          title: p.title,
          error: p.content ? null : "no copy captured by then",
        }))
      : await fetchPages(urls, { maxChars });
  let [site] = await read([url], 12_000);
  let asOfNote: string | null = null;
  if (at && !site?.content) {
    // No copy of this address then: the company may have used another one (lovable.app was lovable.dev until 2026).
    const alt = await earlierAddress(url, at);
    if (alt) {
      asOfNote = `${hostOf(url)} has no copy from before ${opts.asOf}, so this was read from ${hostOf(alt.finalUrl)}, the same name's website as Keenable captured it then.`;
      url = alt.finalUrl;
      site = alt;
    }
  }
  if (!site?.content) {
    if (at) throw new PublicError(await noCopyMessage(url, opts.asOf!));
    throw new Error(`Could not read ${url}: ${site?.error ?? "empty page"}`);
  }
  // The About page usually says where the company is based, and the country decides which registries to search.
  const aboutUrls = aboutLinks(site.content, site.finalUrl).slice(0, 2);
  const about = aboutUrls.length ? (await read(aboutUrls, 5_000).catch(() => [])).filter((p) => p.content) : [];

  const [profile, registry] = await Promise.all([
    extractJson(
    `Read this company website and describe the company. Use only facts the pages state; use null when they don't say.
Stage is one of: idea, pre-seed, seed, series A, growth, established. TRL is the technology readiness level (1-9) if it can be told from the pages.

WEBSITE ${site.finalUrl}
"""
${site.content}
"""
${about.map((p) => `\nPAGE ${p.finalUrl}\n"""\n${p.content}\n"""`).join("\n")}`,
      ProfileSchema,
      { effort: "low" },
    ),
    at ? Promise.resolve(null) : lookupFinnishCompany(url, site.title).catch(() => null),
  ]);
  // The official register settles the country (and the name) when the website doesn't say.
  if (registry) {
    profile.country ??= "Finland";
    if (!profile.name || profile.name.length < 2) profile.name = registry.name;
  }

  // Any country, any kind of grant, all found with Keenable search:
  //   1. the official registries where the country's grants are published (registries.ts), and the supranational ones
  //      that cover it (the EU portal in Europe), in the registry's own language where it isn't English;
  //   2. the funders Claude names for this company, for national and regional funders the registry list doesn't have;
  //   3. a few open queries in words funders use around the world ("call for proposals", "solicitation", "competition").
  const country = profile.country ?? "";
  const topics = profile.searchTopics.slice(0, 3);
  const topic = topics[0] ?? profile.sector ?? "";
  const localTopic = profile.localTopics[0] ?? topic;
  const year = Number(today0.slice(0, 4));
  type Q = [string, Parameters<typeof search>[1]];
  const registries = registriesFor(profile.country);
  const registryQueries: Q[] = registries.slice(0, 6).flatMap((r): Q[] => {
    const t = r.local ? localTopic : topic;
    const qs: Q[] = [[`${t} ${r.local ? "" : "grant call funding open "}${year} ${year + 1}`, { maxResults: 6, site: r.domain }]];
    // The EU portal holds hundreds of open calls: a second topic finds more of them.
    if (r.domain === "ec.europa.eu" && topics[1]) qs.push([`${topics[1]} call for proposals ${year} ${year + 1}`, { maxResults: 6, site: r.domain }]);
    return qs;
  });
  const domainOf = (d: string) => d.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].trim().toLowerCase();
  const covered = (d: string) => registries.some((r) => d === r.domain || d.endsWith(`.${r.domain}`));
  const funderQueries: Q[] = profile.funders
    .map((f) => domainOf(f.domain))
    .filter((d, i, all) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d) && all.indexOf(d) === i && !covered(d))
    .slice(0, 4)
    .map((d): Q => [`${topic} funding call grant open ${year} ${year + 1}`, { maxResults: 6, site: d }]);
  const openQueries: Q[] = [
    ...topics.slice(0, 2).map((t): Q => [`${t} grant call for proposals open ${country} ${year + 1}`.trim(), { maxResults: 8 }]),
    [`${country} ${topic} funding opportunity solicitation competition for companies ${year + 1}`.trim(), { maxResults: 8 }],
    ...profile.grantTypes.slice(0, 1).map((g): Q => [`${g} ${country} ${topic} open call`.trim(), { maxResults: 6 }]),
  ];
  const queries: Q[] = [...registryQueries, ...funderQueries, ...openQueries];
  const run = ([q, o]: Q): Promise<SearchResult[]> =>
    at
      ? timeMachineSearch(q, at, { domain: o?.site, maxResults: o?.maxResults }).then((rs) =>
          // Only copies captured before the day (the Time Machine's own promise, checked again here).
          rs.filter((r) => !r.acquiredAt || r.acquiredAt <= at).map((r) => ({ url: r.url, title: r.title, snippet: r.snippet, publishedAt: r.acquiredAt })),
        )
      : search(q, o);
  // Time Machine: the researched calls' own pages as Keenable captured them before the day. Title and text come from
  // that copy (never today's deadline, rules or winners); a call whose page has no copy from then is left out.
  // One fetch per call, so the result keeps the call's own address: the verdict then finds it as the researched call.
  const knownThen: Promise<SearchResult[]> = at
    ? Promise.all(
        KNOWN_CALLS.map((k) =>
          timeMachineFetch([k.url], at, 3_000)
            .then(([p]) => (p?.content ? [{ url: k.url, title: p.title ?? k.title, snippet: p.content.slice(0, 1_500), publishedAt: p.acquiredAt }] : []))
            .catch(() => []),
        ),
      ).then((xs) => xs.flat())
    : Promise.resolve([]);
  const settled = [{ status: "fulfilled" as const, value: await knownThen }, ...(await Promise.allSettled(queries.map(run)))];
  const seen = new Set<string>();
  const results: SearchResult[] = [];
  for (const s of settled) {
    if (s.status !== "fulfilled") continue;
    for (const r of s.value) {
      if (seen.has(r.url) || knownCalls.some((k) => k.url === r.url)) continue;
      seen.add(r.url);
      results.push(r);
    }
  }

  const today = today0;
  const known = knownCalls.map(
    (k) => `- id: ${k.id} | ${k.title} | ${k.funder} | deadline: ${k.deadline ?? "see note"} | ${k.summary}${k.note ? ` | NOTE: ${k.note}` : ""}`,
  ).join("\n");
  const found = results
    .slice(0, MAX_RESULTS)
    .map((r, i) => `${i + 1}. ${r.title}\n   ${r.url}\n   ${r.snippet.replace(/\s+/g, " ")}`)
    .join("\n");

  const picked = await extractJson(
    `Today is ${today}. Pick the funding calls (at most 8) that this company could realistically apply to. Returning none is a good answer when nothing fits.

COMPANY
${JSON.stringify({ ...profile, searchTopics: undefined })}

KNOWN CALLS (researched; use them only when they fit, never to fill the list)
${known || "(none)"}

SEARCH RESULTS
${found || "(none)"}

Rules:
- Only pick a search result if it is a funder's or an official registry's page for one specific call or programme that is open or opening, not a news article, a third-party aggregator (official government registries are fine), a list, a past competition or an award.
- Skip calls whose deadline has passed, unless the call recurs yearly and the note says when it reopens.
- Copy the deadline and amount only if the known call or the snippet states them; otherwise null. Never guess.
- Any country and any kind of public funding counts: national, regional and supranational programmes, government agencies, foundations; R&D, innovation, export, investment, pilot, hiring or training grants.
- Only include a call when the company's own field matches the call's scope (for example clean energy, deep tech, the creative industries) and the company isn't plainly excluded (for example a company based outside the funder's country or region, or a consumer app for a deep-tech call). Judge fit on scope: missing partners, a closed round or other conditions to check are for the paid verdict, not reasons to leave a call out. Weak fits are dropped.
- Order by fit, best first.`,
    PickSchema,
    { effort: "low" },
  );

  const calls: CallSummary[] = [];
  const openAllYear = new Set<string>(); // continuous calls: no "not open yet, expected …" badge
  for (const p of picked.calls) {
    if (p.fit === "weak") continue; // a free list padded with poor fits costs the consultant a credit for nothing
    const k = p.knownId ? knownCalls.find((c) => c.id === p.knownId) : undefined;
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
          title: standaloneTitle(p.title, p.funder),
          funder: p.funder,
          url: r!.url,
          deadline: p.deadline && /^\d{4}-\d{2}-\d{2}$/.test(p.deadline) && p.deadline >= today ? p.deadline : null,
          // Only an amount written in the snippet: it feeds the paid € per hour, so a misread total must not get through.
          amountEur: p.amountEur != null && numberAppears(p.amountEur, r!.snippet) ? p.amountEur : null,
          fitReason: p.fitReason,
          recurring: null,
        };
    if (calls.some((c) => c.id === call.id || c.url === call.url)) continue;
    if (!k && p.openAllYear) openAllYear.add(call.id);
    calls.push(call);
  }

  // Calls found by search, and every call in a Time Machine run, rarely have a deadline in their snippet: read the
  // call's page (the copy from before the day in a Time Machine run) for it.
  await withCap(
    fillDeadlines(
      calls.filter((c) => !c.deadline && !openAllYear.has(c.id)),
      at,
      today,
    ).then(() => true),
    25_000,
  );

  // "Not open now, expected …": Time Machine first (a sourced copy of an earlier edition), then the researched openings.
  await Promise.all(
    calls.map(async (c) => {
      if (at) return; // a Time Machine run: the editions after that day aren't known yet
      const k = KNOWN_CALLS.find((x) => x.id === c.id);
      if (c.deadline && c.deadline >= today) return;
      if (openAllYear.has(c.id)) return;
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

  saveCalls(calls, Boolean(at));
  const company: CompanyProfile = {
    url: opts.asOf ? withAsOf(url, opts.asOf) : url,
    name: profile.name,
    country: profile.country,
    stage: profile.stage,
    sector: profile.sector,
    teamSize: profile.teamSize,
    trl: profile.trl,
    summary: profile.summary,
  };
  const checked = knownCalls.length + Math.min(results.length, MAX_RESULTS);
  return {
    company,
    calls,
    checked,
    excluded: Math.max(0, checked - calls.length),
    ...(opts.asOf ? { asOf: opts.asOf } : {}),
    ...(asOfNote ? { asOfNote } : {}),
  };
}

function hostOf(u: string): string {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
}

/**
 * Time Machine: the same name under another ending, captured before the day (lovable.app -> lovable.dev). Only for a
 * plain name.tld: a subdomain's parent (harbor.aaltoes.com -> aaltoes.com) is usually another organisation. The page
 * must mention the name, and the company page says which site was read, so the user can tell if it's the wrong one.
 */
async function earlierAddress(url: string, at: string): Promise<Page | null> {
  const parts = hostOf(url).split(".");
  if (parts.length !== 2) return null;
  const [name, tld] = parts;
  if (name.length < 4) return null;
  const tlds = ["com", "dev", "io", "ai", "co", "app", "eu", "net", "org", "fi", "de", "se", "tech"].filter((t) => t !== tld);
  const candidates = tlds.map((t) => `https://${name}.${t}/`);
  const batches = await Promise.all([candidates.slice(0, 10), candidates.slice(10)].map((b) => (b.length ? timeMachineFetch(b, at, 12_000).catch(() => []) : [])));
  const hit = batches.flat().find((p) => p.content && p.content.toLowerCase().includes(name.toLowerCase()));
  return hit ? { content: hit.content, finalUrl: hit.url, title: hit.title, error: null } : null;
}

/** Why a Time Machine run can't start: when Keenable first captured the site, so the user can pick a later day. */
async function noCopyMessage(url: string, asOf: string): Promise<string> {
  const first = await timeMachineVersions(url, "month")
    .then((vs) => vs.map((v) => v.acquiredAt).filter(Boolean).sort()[0] ?? null)
    .catch(() => null);
  return first
    ? `Keenable's Time Machine first captured ${hostOf(url)} on ${first.slice(0, 10)}, so it has no copy from before ${asOf}. Pick a later date, or paste the website the company used then.`
    : `Keenable's Time Machine has no copy of ${hostOf(url)} from before ${asOf}. Pick a later date, or paste the website the company used then.`;
}

const DeadlineSchema = z.object({
  deadlines: z.array(
    z.object({
      call: z.number().int().describe("CALL number"),
      deadline: z.string().nullable().describe("YYYY-MM-DD: the next deadline or cut-off on or after TODAY that the text states; null if none"),
      quote: z.string().nullable().describe("the words from the text that state that date, copied character for character"),
    }),
  ),
});

/** A deadline quote is often just a date ("6 May 2026"), shorter than a rule quote: it must hold a year and be on the page. */
function dateQuoted(quote: string, text: string): boolean {
  const q = normalizeForMatch(quote).replace(/^["'.…\s]+|["'.…\s]+$/g, "");
  return q.length >= 6 && /\b20\d\d\b/.test(q) && normalizeForMatch(text).includes(q);
}

/** The lines of a call page that mention a deadline or cut-off and a year (any of the usual languages). */
function deadlineLines(text: string): string {
  // Windows around each deadline word that hold a year: pages often arrive as one long line, so whole lines would
  // crowd out the one that has the dates.
  const word = /deadline|cut-?off|clos(?:e|es|ing) (?:date|on)|apply by|due date|määräaika|päättyy|frist|date limite|plazo|scadenza/gi;
  const spans: [number, number][] = [];
  for (const m of text.matchAll(word)) {
    const s = Math.max(0, m.index - 120);
    const e = Math.min(text.length, m.index + 380);
    if (!/\b20\d\d\b/.test(text.slice(s, e))) continue;
    const last = spans[spans.length - 1];
    if (last && s <= last[1]) last[1] = e;
    else spans.push([s, e]);
  }
  return spans
    .map(([s, e]) => text.slice(s, e).replace(/\s+/g, " ").trim())
    .join("\n")
    .slice(0, 3_000);
}

/**
 * Next deadline for calls without one, from their own page (in a Time Machine run, the copy captured before the day).
 * Kept only when the quoted words are on the page and the date isn't before today (the run's day).
 */
export async function fillDeadlines(calls: CallSummary[], at: string | null, today: string): Promise<void> {
  if (calls.length === 0) return;
  // The call's page, plus the pages a researched call names for its cut-off dates.
  const pagesFor = (c: CallSummary) => [c.url, ...(KNOWN_CALLS.find((k) => k.id === c.id || k.url === c.url)?.deadlineUrls ?? [])].slice(0, 5);
  const read = async (c: CallSummary) => {
    const pages = at
      ? await timeMachineFetch(pagesFor(c), at, 40_000).catch(() => [])
      : await fetchPages(pagesFor(c), { maxChars: 40_000 }).catch(() => []);
    return pages.map((p) => p.content ?? "").join("\n");
  };
  // One more try for a page that came back empty (a rate limit or a slow copy shouldn't drop a deadline).
  const texts = await Promise.all(calls.map(async (c) => (await read(c)).trim() || (await read(c))));
  const items = calls.map((c, i) => ({ c, lines: deadlineLines(texts[i] ?? "") })).filter((x) => x.lines);
  const ask = async (xs: typeof items) => {
    if (xs.length === 0) return;
    const out = await extractJson(
      `Today is ${today}. For each CALL, give the next application deadline or cut-off date on or after today that its text states, and quote the words that state it. Only a date for applying (not an event, a results date or a project end date). null when the text gives none on or after today. If the text lists dates for several calls and doesn't say which are this call's, give a date only when every list has the same next date on or after today; otherwise null.

${xs.map((x, i) => `CALL ${i + 1}: ${x.c.title}\n"""\n${x.lines}\n"""`).join("\n\n")}`,
      DeadlineSchema,
      { effort: "low" },
    );
    if (process.env.DEBUG_DEADLINES) console.error("[deadlines]", JSON.stringify(xs.map((x) => x.lines)), JSON.stringify(out));
    for (const d of out.deadlines) {
      const x = xs[d.call - 1];
      if (!x || !d.deadline || !/^\d{4}-\d{2}-\d{2}$/.test(d.deadline) || d.deadline < today) continue;
      if (!d.quote || !dateQuoted(d.quote, x.lines)) continue;
      x.c.deadline = d.deadline;
    }
  };
  await ask(items);
  // Asked once more for calls whose page has dates but got none: the answer still has to quote the page.
  await ask(items.filter((x) => !x.c.deadline));
}

/** A short title that doesn't name its funder ("Project grants") gets the funder in front, so it stands on its own. */
export function standaloneTitle(title: string, funder: string): string {
  const t = title.trim();
  const funderWords = funder.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) ?? [];
  const namesFunder = funderWords.some((w) => t.toLowerCase().includes(w));
  return t.split(/\s+/).length <= 4 && !namesFunder ? `${funder}: ${t}` : t;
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

/** pastRun: a Time Machine run never overwrites today's row for a call (its title, deadline, amount); it only adds new ones. */
function saveCalls(calls: CallSummary[], pastRun = false): void {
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
    if (pastRun && (existing || db.prepare("SELECT 1 FROM calls WHERE id = ?").get(c.id))) continue;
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
