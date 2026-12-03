import * as z from "zod/v4";
import { getDb } from "@/lib/db";
import { fetchPages, search, timeMachineFetch, timeMachineSearch, type FetchedPage } from "@/lib/keenable";
import { extractJson } from "@/lib/llm";
import { findCompanyNews, findPublicFinancials, lookupFinnishCompany, type PublicFinancials, type RegistryFacts } from "@/lib/registry";
import type { ClientQuestion, CompanyFacts, Effort, Lookalikes, Odds, Rule, Verdict, Winner } from "@/lib/types";
import { effectiveDeadlineFor } from "../deadline";
import { eurPerHour, recommendationFor } from "../score";
import { normalizeForMatch, numberAppears, quoteAppears } from "../verify";
import { knownCall, type KnownCall } from "./known-calls";
import { loadWinnersTable } from "./winners-table";
import { changesSinceLastRound } from "./changes";

// Live verdict for one company and one call. Claude reads the pages Keenable fetched;
// then every quote, number and winner name is checked against those pages in code.
// Anything that can't be found on its page is dropped, never shown.

const RulesSchema = z.object({
  rules: z.array(
    z.object({
      text: z.string().describe("the rule in plain words, under 15 words"),
      quote: z.string().describe("the funder's exact words from the page, copied character for character, 8-40 words"),
      page: z.number().int().describe("number of the CALL PAGE the quote is from"),
      status: z.enum(["pass", "fail", "unclear"]),
      unclearKind: z
        .enum(["fact", "condition"])
        .nullable()
        .describe(
          'unclear rules only: "fact" = a fact about the company that one question settles (size, country, legal form, TRL, revenue, age, earlier funding, other pending applications); "condition" = something the call requires the company to obtain or arrange with others (partners, a required letter of intent, secured co-financing); something the call only encourages or recommends is a "fact", never a "condition". Grant caps, project cost ranges and durations are neither: leave those rules out. null for pass or fail',
        ),
      why: z
        .string()
        .describe("one or two sentences on this company, citing what its website says or doesn't say; for fail or unclear, end with what to do about it"),
      ask: z
        .object({
          question: z.string().describe("one short question the consultant asks the client, in plain words"),
          kind: z.enum(["yesno", "number", "choice", "text"]),
          passIf: z.boolean().nullable().describe("yesno: the answer that passes the rule"),
          unit: z.string().nullable().describe("number: unit, e.g. employees, EUR, TRL"),
          min: z.number().nullable().describe("number: lower end of a sensible slider range"),
          max: z.number().nullable().describe("number: upper end of a sensible slider range"),
          op: z.enum(["<", "<=", ">", ">=", "=="]).nullable().describe("number: the answer passes when answer op threshold"),
          threshold: z.number().nullable().describe("number: the limit from the rule"),
          options: z
            .array(z.object({ label: z.string(), status: z.enum(["pass", "fail", "unclear"]) }))
            .nullable()
            .describe("choice: 2-4 answers, each with the status it leads to"),
        })
        .nullable()
        .describe("fail or unclear rules only: the one client question that settles the rule; null for pass rules"),
    }),
  ),
  financials: z
    .object({
      snippet: z.number().int().describe("number of the PUBLIC FINANCIALS snippet the figures are from"),
      year: z.string().nullable().describe("financial year the figures are for, e.g. 2025"),
      revenueEur: z.number().nullable(),
      resultEur: z.number().nullable().describe("operating result or net result, negative for a loss"),
      employees: z.number().int().nullable(),
    })
    .nullable()
    .describe("latest-year figures from PUBLIC FINANCIALS, null if none are given"),
  effort: z.object({
    hours: z.number().int().describe("estimated hours to prepare the application"),
    drivers: z
      .array(z.string())
      .describe('2-5 parts of the work, each with its own hour estimate, e.g. "Short proposal, max 10 pages + 3-min video: ~40 h"; the hours must add up to the total'),
  }),
});

const PastRoundSchema = z.object({
  odds: z
    .object({
      page: z.number().int().describe("number of the RESULTS PAGE the numbers are from"),
      stages: z
        .array(z.object({ label: z.string().describe("Applied, Invited, Interviewed, Eligible or Funded"), count: z.number().int() }))
        .describe('the selection funnel in order: the first stage must be all applications received (label "Applied"), the last = funded'),
    })
    .nullable()
    .describe("null unless the pages state how many applied and how many were funded"),
  winners: z.array(
    z.object({
      company: z.string().describe("winner's name (company or project) exactly as written on the page"),
      country: z.string().nullable(),
      year: z.number().int().nullable().describe("year it won, if the page says"),
      page: z.number().int().describe("number of the WINNERS PAGE that names it"),
      similarity: z.number().int().min(0).max(10).describe("how similar to this company: field, technology, country, stage"),
      whySimilar: z.string().describe("one short phrase"),
    }),
  ),
  lookalikesSummary: z
    .string()
    .nullable()
    .describe(
      'two sentences: who among the winners resembles this company (counts you can read off the pages), then how they got in and the next step for this company, marked "(our reading)"; null if no winners',
    ),
});

export interface VerdictSources {
  rulesUrls: string[];
  resultsUrls: string[];
  winnersUrls: string[];
  roundLabel: string | null;
  roundYear: number | null;
}

export interface VerdictOptions {
  /**
   * Backtest: build the verdict as it would have looked at this moment (RFC 3339). Every page is read with
   * Keenable Time Machine as captured then, so nothing published later (like the results) can leak in.
   * The register is used only if the company was registered before then, financials and news come from Time Machine
   * copies too, and the effective deadline and saving are skipped.
   */
  asOf?: string;
  /** Replace the call's sources (e.g. the previous round's pages for a backtest). */
  sources?: Partial<VerdictSources>;
  /** Called with every page the verdict read and when it was captured (backtests: proof that nothing came from after asOf). */
  onPages?: (pages: { url: string; capturedAt: string | null; used: boolean }[]) => void;
}

export async function buildVerdictLive(callId: string, companyUrl: string, opts: VerdictOptions = {}): Promise<Verdict> {
  const call = loadCall(callId);
  const sources = { ...(await sourcesFor(call, opts.asOf)), ...opts.sources };

  const urls = unique([companyUrl, ...sources.rulesUrls, ...sources.resultsUrls, ...sources.winnersUrls]);
  const fetched = opts.asOf ? await fetchAsOf(urls.slice(0, 20), opts.asOf) : await fetchPages(urls.slice(0, 20), { maxChars: 32_000 });
  const page = (u: string) => fetched[urls.indexOf(u)];
  const company = page(companyUrl);
  if (!company?.content) throw new Error(`Could not read the company website ${companyUrl}`);
  // Homepages rarely state size, location or maturity; About / Team pages often do. Read up to two of them
  // (as they were at asOf in a backtest).
  const extraUrls = aboutLinks(company.content, company.finalUrl);
  // Optional pages: if Keenable fails on them, judge from the homepage rather than refund the whole verdict.
  const extra = extraUrls.length
    ? (await (opts.asOf ? fetchAsOf(extraUrls, opts.asOf) : fetchPages(extraUrls, { maxChars: 8_000 })).catch(() => [])).filter(ok)
    : [];

  opts.onPages?.([...fetched, ...extra].map((p) => ({ url: p.finalUrl, capturedAt: p.publishedAt, used: Boolean(p.content) })));

  const rulesPages = sources.rulesUrls.map(page).filter(ok);
  const resultsPages = sources.resultsUrls.map(page).filter(ok);
  const winnersPages = sources.winnersUrls.map(page).filter(ok);
  if (rulesPages.length === 0) throw new Error(`Could not read the call page ${call.url}`);

  // Beyond the website: the official register (Finnish companies), public financials, and for any country what news
  // and company databases say about headcount, revenue and funding. In a historical check, only what was true then:
  // the register only if the company was registered before the day (without today's status), and the financials and
  // news only from Keenable Time Machine copies captured before it.
  const day = opts.asOf?.slice(0, 10);
  const found = await lookupFinnishCompany(companyUrl, company.title).catch(() => null);
  const registry = !found || (day && (!found.registered || found.registered > day)) ? null : day ? { ...found, active: true, situations: [] } : found;
  const companyName = registry?.name ?? (company.title?.split(/\s[|–—-]\s|[|:]/)[0]?.trim() || new URL(companyUrl).hostname.replace(/^www\./, "").split(".")[0]);
  const [financials, news] = await Promise.all([
    registry ? findPublicFinancials(registry, opts.asOf).catch(() => null) : Promise.resolve(null),
    findCompanyNews(companyName, opts.asOf).catch(() => null),
  ]);

  // Past winners profiled from their own sites (Keenable SELECT, precomputed). Not in a backtest: it's today's data.
  const winnersTable = opts.asOf ? null : loadWinnersTable(callId);
  const profilesBlock = winnersTable?.length
    ? `WINNER PROFILES (from each winner's own website, read with Keenable SELECT)\n` +
      winnersTable
        .map((w) => `- ${w.company}${w.country ? ` (${w.country})` : ""}: ${w.product ?? "?"}; customers: ${w.customers ?? "?"}; stage: ${w.stage ?? "?"}`)
        .join("\n")
    : "";

  const companyBlock =
    `COMPANY WEBSITE ${company.finalUrl}\n"""\n${company.content}\n"""\n\n` +
    extra.map((p) => `COMPANY PAGE ${p.finalUrl}\n"""\n${p.content.slice(0, 8_000)}\n"""\n\n`).join("") +
    registerBlock(registry, financials, day) +
    "\n" +
    newsBlock(news);
  const today = (opts.asOf ?? new Date().toISOString()).slice(0, 10);

  // Runs alongside the two Claude calls below; never in a backtest. A failure only drops the section.
  const changesP = opts.asOf
    ? Promise.resolve(null)
    : changesSinceLastRound({ title: call.title, funder: call.funder, url: call.url }, rulesPages).catch(() => null);

  const [rulesOut, pastOut] = await Promise.all([
    extractJson(
      `Today is ${today}. You screen one company against one funding call for a grant consultant.

CALL: ${call.title} (${call.funder})
${call.note ? `NOTE: ${call.note}\n` : ""}
${numbered("CALL PAGE", rulesPages)}

${winnersPages.length ? `PREVIOUS ROUND'S WINNERS (to check rules that exclude earlier winners)\n${winnersPages.map((p) => `${p.finalUrl}\n"""\n${p.content.slice(0, 8_000)}\n"""`).join("\n")}\n\n` : ""}${companyBlock}

List between 4 and 8 of the call's eligibility rules and hard requirements, most decisive first.${
        call.known?.keyRules?.length
          ? `\nAlways include these rules when the CALL PAGES state them: ${call.known.keyRules.map((r) => `"${r}"`).join("; ")}.`
          : ""
      } Go through each of these and include every one the CALL PAGES state:
- who may apply (legal form, single company or consortium, partners needed)
- company size (SME, mid-cap, start-up age)
- where the applicant must be established or registered
- technology or product maturity (TRL, prototype, validation)
- topic or scope the project must fit
- money: co-financing, own funding, minimum or maximum budget
- exclusions (companies in difficulty, previous winners, sectors not funded)
For each rule, quote the funder's exact words from a CALL PAGE: one sentence or list item, copied character for character. Do not paraphrase, translate, shorten mid-sentence or fix typos. If you cannot quote a rule, leave it out.
Status: pass if the website, the official register, the public financials or the PUBLIC WEB FACTS show the company meets it; fail if they show it doesn't; unclear if they don't say. In "why", name which of these you used, and for a web fact give its link and date. For company size, a stated headcount and revenue far below the SME limits (under 250 staff, under EUR 50 million turnover) show an SME; ownership by a large group would not, so mention it if a source says so.
Requirements about the application itself (how and where to submit, page limits, project duration, which module or topic to choose, documents to attach) and the funding's own design (maximum or minimum grant, equity ranges, funding rates, project cost ranges) are not facts about the company: never mark them pass, and leave them out of the list. Mention them under effort if they matter.
If the call excludes companies that won an earlier round and the company is named among the PREVIOUS ROUND'S WINNERS, that rule is fail.
A mandatory requirement the company must already have in place to apply (a consortium with partners in other countries, a co-applicant) is fail when the website names no such partners: say what is missing and how to get it. Something only encouraged or recommended is never fail, at most unclear.
Effort: break the hours down by part of the work, and label them as estimates.
For every fail or unclear rule, add "ask": the one question a consultant would ask the client on the first call to settle it. If the NOTE says the call has closed, ask about preparing for the next edition (partners, budget, documents), never about the closed round's deadlines or submissions. Pick the input that fits the answer: yesno for a yes/no fact (set passIf); number for a count or amount with a limit in the rule (staff, budget in EUR, TRL; set op and threshold, and min/max when a slider makes sense); choice for 2-4 distinct answers that lead to different outcomes; text only when nothing else fits.
Financials: copy the latest year's revenue, result and headcount from PUBLIC FINANCIALS if given.
Effort: estimate the hours to prepare the application from what the pages say about the process (page limits, videos, interviews, annexes, consortium building).`,
      RulesSchema,
      { effort: "medium" },
    ),
    resultsPages.length + winnersPages.length === 0
      ? Promise.resolve(null)
      : extractJson(
          `You summarise the previous round of a funding call for a grant consultant.

CALL: ${call.title} (${call.funder})
PREVIOUS ROUND (for the odds): ${sources.roundLabel ?? "the most recent round on these pages"}

${numbered("RESULTS PAGE", resultsPages)}

${numbered("WINNERS PAGE", winnersPages)}

${profilesBlock}

${companyBlock}

1. odds: the selection funnel of that round, using only numbers written on a RESULTS PAGE. null if the pages don't give both the number of applications and the number funded.
2. winners: up to 8 winners (companies or funded projects) named on a WINNERS PAGE, most similar to this company first. Copy each name exactly as written. A WINNERS PAGE may describe one winner or one project, or list winners from several rounds.
3. lookalikesSummary: first, how many winners resemble this company (country or region, field), using only counts you can read off the pages. Then the pattern in how those winners got in (for example who led the project, which countries, what funding came first) and the next step it suggests for this company, marked "(our reading)".`,
          PastRoundSchema,
          { effort: "low" },
        ),
  ]);

  // ---- verify rules: the quote must be on the page it cites ----
  const rules: Rule[] = [];
  for (const r of rulesOut.rules) {
    const cited = rulesPages[r.page - 1];
    const home = cited && quoteAppears(r.quote, cited.content) ? cited : rulesPages.find((p) => quoteAppears(r.quote, p.content));
    if (!home) {
      if (process.env.DEBUG_VERDICT) console.warn(`[verdict] dropped rule, quote not on page ${r.page}: "${r.quote}"`);
      continue;
    }
    rules.push({
      text: r.text,
      status: r.status,
      why: r.why,
      source: { url: home.url, title: home.title ?? undefined, quote: r.quote },
      ask: r.status === "pass" ? null : toClientQuestion(r.ask, `q${rules.length + 1}`),
      unclearKind: r.status === "unclear" ? (r.unclearKind ?? "fact") : null,
    });
  }

  // ---- verify odds: every count must be written on its page ----
  let odds: Odds | null = null;
  const o = pastOut?.odds;
  if (o && o.stages.length >= 2) {
    // A round's numbers are often split across pages (applications announced at the cut-off, selections later),
    // so each count may be written on any of the call's results pages. If the first stage (all applications)
    // can't be confirmed, show no odds: a funnel that starts at interviews would overstate the chances.
    const home = resultsPages[o.page - 1] ?? resultsPages[0];
    const onSomePage = (n: number) => resultsPages.some((p) => numberAppears(n, p.content));
    const stages = o.stages.filter((s) => s.count > 0 && onSomePage(s.count));
    const startsWithApplications = /appl|submi|propos|receiv|entr/i.test(o.stages[0]?.label ?? "");
    if (
      home &&
      startsWithApplications &&
      stages.length >= 2 &&
      stages[0] === o.stages[0] &&
      // and the last stage (funded) must be confirmed too: a funnel cut at interviews would overstate odds and € per hour
      stages[stages.length - 1] === o.stages[o.stages.length - 1] &&
      stages[0].count >= stages[stages.length - 1].count
    ) {
      odds = {
        round: sources.roundLabel ?? "Previous round",
        stages,
        successRate: stages[stages.length - 1].count / stages[0].count,
        source: { url: home.url, title: home.title ?? undefined },
      };
    }
  }

  // ---- verify winners: the name must be on its page ----
  const winners: Winner[] = [];
  for (const w of pastOut?.winners ?? []) {
    const home = winnersPages[w.page - 1] ?? winnersPages.find((p) => nameAppears(w.company, p.content));
    if (!home || !nameAppears(w.company, home.content)) continue;
    winners.push({
      company: w.company,
      country: w.country,
      year: w.year && numberAppears(w.year, home.content) ? w.year : (sources.roundYear ?? new Date().getFullYear()),
      amountEur: null,
      source: { url: home.url, title: home.title ?? undefined },
      whySimilar: w.whySimilar,
    });
  }
  const ranked = [...winners].sort(
    (a, b) => (similarity(pastOut, b.company) ?? 0) - (similarity(pastOut, a.company) ?? 0),
  );
  const lookalikes: Lookalikes | null =
    ranked.length > 0 ? { summary: pastOut?.lookalikesSummary ?? `${ranked.length} past winners found.`, closest: ranked.slice(0, 3) } : null;

  const companyFacts = factsFrom(registry, financials, rulesOut.financials);

  const effort: Effort = { hours: Math.max(1, rulesOut.effort.hours), drivers: rulesOut.effort.drivers };
  const recommendation = recommendationFor(rules);
  const verdict: Verdict = {
    callId,
    companyUrl,
    recommendation,
    headline: headlineFor(recommendation, rules, call.note ?? null),
    rules,
    odds,
    winners: ranked,
    lookalikes,
    effort,
    eurPerHour: eurPerHour(call.amountEur, odds?.successRate ?? null, effort.hours),
    createdAt: new Date().toISOString(),
    companyFacts,
    effectiveDeadline: opts.asOf ? null : effectiveDeadlineFor(callId),
    winnersTable,
    // Optional section: capped, so a slow Time Machine read can't push a good verdict past the unlock timeout (a refund).
    changes: await Promise.race([changesP, new Promise<null>((resolve) => setTimeout(() => resolve(null), 20_000))]),
  };
  if (!opts.asOf) saveVerdict(verdict);
  return verdict;
}

// ---------- helpers ----------

interface CallInfo {
  id: string;
  title: string;
  funder: string;
  url: string;
  amountEur: number | null;
  note?: string;
  known?: KnownCall;
}

function loadCall(callId: string): CallInfo {
  const k = knownCall(callId);
  if (k) return { id: k.id, title: k.title, funder: k.funder, url: k.url, amountEur: k.amountEur, note: k.note, known: k };
  const row = getDb().prepare("SELECT id, title, funder, url, amount_eur FROM calls WHERE id = ?").get(callId) as
    | { id: string; title: string; funder: string; url: string; amount_eur: number | null }
    | undefined;
  if (!row) throw new Error(`Unknown call id: ${callId}. Run a scan first.`);
  return { id: row.id, title: row.title, funder: row.funder, url: row.url, amountEur: row.amount_eur };
}

async function sourcesFor(call: CallInfo, asOf?: string): Promise<VerdictSources> {
  if (call.known) {
    return {
      rulesUrls: call.known.rulesUrls,
      resultsUrls: call.known.resultsUrls,
      winnersUrls: call.known.winnersUrls,
      roundLabel: call.known.roundLabel,
      roundYear: call.known.roundYear,
    };
  }
  // Unknown call: look for the previous round's results on the web (in a Time Machine run, the web as it was then).
  const q = `${call.title} ${call.funder} results applications received projects selected for funding`;
  const found = await (asOf ? timeMachineSearch(q, asOf, { maxResults: 6 }) : search(q, { maxResults: 6 })).catch(() => []);
  const past = found.filter((r) => r.url !== call.url).slice(0, 2).map((r) => r.url);
  return { rulesUrls: [call.url], resultsUrls: past, winnersUrls: past, roundLabel: null, roundYear: null };
}

function registerBlock(r: RegistryFacts | null, f: PublicFinancials | null, day?: string): string {
  if (!r) return "OFFICIAL REGISTER: not available for this check (company not found in the Finnish Trade Register, or registered after the check's date).";
  const lines = [
    `OFFICIAL REGISTER (Finnish Trade Register, ${r.sourceUrl}${day ? `; facts already true on ${day}` : ""})`,
    `name: ${r.name}; business ID: ${r.businessId}; legal form: ${r.legalForm ?? "?"}; registered: ${r.registered ?? "?"};`,
    `home town: ${r.city ?? "?"}; industry: ${r.industry ?? "?"}; ${
      day ? "status on that day: not checked (historical check)" : `status: ${r.active ? "active" : "not active"}${r.situations.length ? `; ${r.situations.join(", ")}` : ""}`
    }`,
  ];
  const snippets = f?.snippets ?? [];
  lines.push(
    snippets.length
      ? `PUBLIC FINANCIALS\n${snippets.map((s, i) => `${i + 1}. ${s.url}${s.date ? ` (${s.date.slice(0, 10)})` : ""}\n   ${s.text}`).join("\n")}`
      : "PUBLIC FINANCIALS: none found.",
  );
  return lines.join("\n");
}

/** News and company databases about the company's size and money, any country (as captured before the day in a historical check). */
function newsBlock(n: PublicFinancials | null): string {
  const s = n?.snippets ?? [];
  return s.length
    ? `PUBLIC WEB FACTS (news and company databases found with Keenable; each with its link and date)\n${s
        .map((x, i) => `${i + 1}. ${x.url}${x.date ? ` (${x.date.slice(0, 10)})` : ""}\n   ${x.text}`)
        .join("\n")}`
    : "PUBLIC WEB FACTS: none found.";
}

/** Register facts plus the financial figures Claude read, keeping only figures written in the cited snippet. */
function factsFrom(
  r: RegistryFacts | null,
  f: PublicFinancials | null,
  read: z.infer<typeof RulesSchema>["financials"],
): CompanyFacts | null {
  if (!r) return null;
  const snippet = read ? f?.snippets[read.snippet - 1] : undefined;
  const keep = (n: number | null) => (n != null && snippet && numberAppears(Math.abs(Math.round(n)), snippet.text) ? n : null);
  const revenueEur = keep(read?.revenueEur ?? null);
  const resultEur = keep(read?.resultEur ?? null);
  const employees = keep(read?.employees ?? null);
  const anyFigure = revenueEur != null || resultEur != null || employees != null;
  return {
    name: r.name,
    businessId: r.businessId,
    registered: r.registered,
    legalForm: r.legalForm,
    industry: r.industry,
    city: r.city,
    active: r.active,
    flags: r.situations,
    revenueEur,
    resultEur,
    employees,
    financialYear: anyFigure ? (read?.year ?? null) : null,
    source: { url: r.sourceUrl, title: "Finnish Trade Register (YTJ)" },
    financialsSource: anyFigure && snippet ? { url: snippet.url, title: snippet.title || undefined } : null,
  };
}

/** Reads pages as Keenable captured them at `asOf`, 10 per Time Machine call, in the shape fetchPages returns. */
async function fetchAsOf(urls: string[], asOf: string): Promise<FetchedPage[]> {
  const chunks: string[][] = [];
  for (let i = 0; i < urls.length; i += 10) chunks.push(urls.slice(i, i + 10));
  const got = (await Promise.all(chunks.map((c) => timeMachineFetch(c, asOf, 32_000)))).flat();
  return urls.map((u, i) => {
    const r = got[i];
    return {
      url: u,
      finalUrl: r?.url ?? u,
      title: r?.title ?? null,
      content: r?.content ?? "",
      publishedAt: r?.acquiredAt ?? null,
      truncated: false,
      error: r?.content ? null : "not captured by then",
    };
  });
}

/** Turns Claude's flat question into the typed ClientQuestion; anything incomplete becomes a free-text question. */
function toClientQuestion(raw: z.infer<typeof RulesSchema>["rules"][number]["ask"], id: string): ClientQuestion | null {
  if (!raw || !raw.question.trim()) return null;
  const question = raw.question.trim();
  const text: ClientQuestion = { id, question, input: { kind: "text", placeholder: null } };
  switch (raw.kind) {
    case "yesno":
      return raw.passIf === null ? text : { id, question, input: { kind: "yesno", passIf: raw.passIf } };
    case "number":
      if (raw.op === null || raw.threshold === null) return text;
      return {
        id,
        question,
        input: {
          kind: "number",
          unit: raw.unit,
          min: raw.min,
          max: raw.max !== null && raw.min !== null && raw.max <= raw.min ? null : raw.max,
          op: raw.op,
          threshold: raw.threshold,
        },
      };
    case "choice": {
      const options = (raw.options ?? []).filter((o) => o.label.trim());
      return options.length >= 2 ? { id, question, input: { kind: "choice", options: options.slice(0, 4) } } : text;
    }
    default:
      return text;
  }
}

/** Up to two same-site links that look like About / Team / Company pages, in any of a few languages. */
export function aboutLinks(markdown: string, base: string): string[] {
  let host: string;
  try {
    host = new URL(base).hostname.replace(/^www\./, "");
  } catch {
    return [];
  }
  const pattern =
    /(about|team|company|who-?we-?are|our-?story|people|leadership|meista|yritys|om-?oss|ueber-?uns|uber-?uns|chi-?siamo|quienes-?somos|a-?propos|over-?ons)/i;
  const found: string[] = [];
  for (const m of markdown.matchAll(/\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g)) {
    try {
      const u = new URL(m[1], base);
      u.hash = "";
      if (u.hostname.replace(/^www\./, "") !== host || !pattern.test(u.pathname)) continue;
      if (/\.(pdf|jpg|png|svg)$/i.test(u.pathname) || /blog|news|career|jobs/i.test(u.pathname)) continue;
      const s = u.toString();
      if (!found.includes(s) && s !== base) found.push(s);
    } catch {
      // not a URL
    }
    if (found.length >= 2) break;
  }
  return found;
}

function numbered(label: string, pages: FetchedPage[]): string {
  if (pages.length === 0) return `(no ${label.toLowerCase()} available)`;
  return pages.map((p, i) => `${label} ${i + 1}: ${p.finalUrl}\n"""\n${p.content}\n"""`).join("\n\n");
}

function ok(p: FetchedPage | undefined): p is FetchedPage {
  return Boolean(p && p.content);
}

function unique(xs: string[]): string[] {
  return [...new Set(xs)];
}

function nameAppears(name: string, text: string): boolean {
  const n = normalizeForMatch(name).replace(/\b(oy|ab|aps|as|gmbh|sas|srl|ltd|bv|sa|ag|oyj)\b\.?/g, "").trim();
  return n.length >= 3 && normalizeForMatch(text).includes(n);
}

function similarity(past: z.infer<typeof PastRoundSchema> | null, company: string): number | undefined {
  return past?.winners.find((w) => w.company === company)?.similarity;
}

function headlineFor(rec: Verdict["recommendation"], rules: Rule[], note: string | null): string {
  const failed = rules.find((r) => r.status === "fail");
  const unclear = rules.find((r) => r.status === "unclear");
  const prefix = note ? `${note.split(".")[0]}. ` : "";
  if (rec === "dont_apply" && failed) return `${prefix}Don't apply yet: ${lower(failed.text)}.`;
  const condition = rules.find((r) => r.status === "unclear" && r.unclearKind === "condition");
  const facts = rules.filter((r) => r.status === "unclear" && r.unclearKind !== "condition").length;
  if (rec === "apply_with_fixes" && condition) return `${prefix}Apply once this is in place: ${lower(condition.text)}.`;
  if (rec === "apply_with_fixes" && unclear)
    return `${prefix}Eligible if ${facts === 1 ? "one fact checks out" : `${facts} facts check out`} with the client, starting with: ${lower(unclear.text)}.`;
  return `${prefix}Apply: all ${rules.length} checked rules pass.`;
}

function lower(s: string): string {
  const t = s.trim().replace(/\.$/, "");
  return t.charAt(0).toLowerCase() + t.slice(1);
}

function saveVerdict(v: Verdict): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO verdicts(call_id, company_url, json, created_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(call_id, company_url) DO UPDATE SET json = excluded.json, created_at = excluded.created_at`,
  ).run(v.callId, v.companyUrl, JSON.stringify(v), v.createdAt);
  const del = db.prepare("DELETE FROM winners WHERE call_id = ?");
  const ins = db.prepare("INSERT INTO winners(call_id, company, country, year, amount_eur, source_url) VALUES (?, ?, ?, ?, ?, ?)");
  db.transaction(() => {
    del.run(v.callId);
    for (const w of v.winners) ins.run(v.callId, w.company, w.country, w.year, w.amountEur, w.source.url);
  })();
}
