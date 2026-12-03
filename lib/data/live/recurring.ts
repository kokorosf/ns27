import * as z from "zod/v4";
import { FeatureNotEnabled, timeMachineSearch, type TimeMachineResult } from "@/lib/keenable";
import { extractJson } from "@/lib/llm";
import type { RecurringInfo } from "@/lib/types";
import { numberAppears } from "../verify";

// "Not open now, expected around …": find earlier editions of a call with Keenable Time Machine.
// We search the funder's own site as it was a year ago, so only pages captured back then can appear,
// and read each edition's opening date from what those old pages say. The next opening is derived:
// the latest past opening plus whole years until it lands in the future.

const EditionsSchema = z.object({
  editions: z.array(
    z.object({
      result: z.number().int().describe("number of the RESULT the date is read from"),
      sameCall: z.boolean().describe("true only if this is an earlier edition of the same call (same programme, same kind of call)"),
      opened: z
        .string()
        .nullable()
        .describe("date the edition first opened for applications (the first stage, e.g. pre-proposals), YYYY-MM-DD, only if the text states it"),
      closed: z.string().nullable().describe("deadline, YYYY-MM-DD, only if the text states it"),
    }),
  ),
});

const TTL_MS = 60 * 60 * 1000;
const cache = new Map<string, { at: number; value: Promise<RecurringInfo | null> }>();

export interface CallRef { title: string; funder: string; url: string }

/** Earlier editions of a call, or null when Time Machine finds none (or isn't enabled). Cached for an hour per call URL. */
export function pastEditions(call: CallRef, now = new Date()): Promise<RecurringInfo | null> {
  const hit = cache.get(call.url);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  const value = findPastEditions(call, now).catch((err) => {
    if (!(err instanceof FeatureNotEnabled) && process.env.DEBUG_VERDICT) console.warn("[recurring]", call.url, err);
    return null;
  });
  cache.set(call.url, { at: Date.now(), value });
  return value;
}

async function findPastEditions(call: CallRef, now: Date): Promise<RecurringInfo | null> {
  const domain = new URL(call.url).hostname.replace(/^www\./, "");
  const yearAgo = new Date(now.getTime() - 365 * 24 * 3600 * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
  const title = call.title.replace(/\b20\d\d\b/g, "").replace(/\s+/g, " ").trim();

  // Two wordings, each read as the site is now and as it was a year ago; merged by URL. The newest editions
  // decide the prediction, so recall matters more than ranking here.
  const nowIso = now.toISOString().replace(/\.\d{3}Z$/, "Z");
  const lastYear = now.getUTCFullYear() - 1;
  const queries = [`${title} call opening deadline`, `${title} ${lastYear}`];
  const runs = await Promise.allSettled(
    queries.flatMap((q) => [yearAgo, nowIso].map((asOf) => timeMachineSearch(q, asOf, { domain, maxResults: 6 }))),
  );
  if (runs.every((r) => r.status === "rejected" && r.reason instanceof FeatureNotEnabled)) throw new FeatureNotEnabled("Time Machine");
  const byUrl = new Map<string, TimeMachineResult>();
  for (const run of runs) {
    if (run.status !== "fulfilled") continue;
    for (const r of run.value) if (r.snippet.trim() && !byUrl.has(r.url)) byUrl.set(r.url, r);
  }
  const usable = [...byUrl.values()].slice(0, 14);
  if (usable.length === 0) return null;

  const listed = usable
    .map((r, i) => `RESULT ${i + 1} (captured ${r.acquiredAt?.slice(0, 10) ?? "?"}): ${r.title}\n${r.url}\n${r.snippet.replace(/\s+/g, " ")}`)
    .join("\n\n");
  const out = await extractJson(
    `These are pages from ${domain} as Keenable Time Machine captured them (capture date on each).
CALL: ${call.title} (${call.funder})

${listed}

For each RESULT that is an earlier edition of this same call, give the date applications opened and the deadline, copied from the text. Use null for any date the text doesn't state. Skip results that are not this call (other calls, events, news about something else).`,
    EditionsSchema,
    { effort: "low", timeoutMs: 60_000 },
  );

  // One opening per page: the earliest date that passes the checks. Later dates on the same page are
  // usually a second stage (full proposals), not a new edition.
  const perPage = new Map<number, string>();
  for (const e of out.editions) {
    const r = usable[e.result - 1];
    if (!r || !e.sameCall || !e.opened || !/^\d{4}-\d{2}-\d{2}$/.test(e.opened)) continue;
    const [y, , d] = e.opened.split("-").map(Number);
    // The year and the day must both be written in the snippet we read the date from.
    if (!numberAppears(y, r.snippet) || !numberAppears(d, r.snippet)) continue;
    // A page whose address names its edition's year (…/2025/…) opened that year or the year before.
    const urlYear = Number(r.url.match(/\b(20\d\d)\b/)?.[1]);
    if (urlYear && y !== urlYear && y !== urlYear - 1) continue;
    const prev = perPage.get(e.result);
    if (!prev || e.opened < prev) perPage.set(e.result, e.opened);
  }
  const openings = new Map<string, TimeMachineResult>();
  for (const [i, date] of perPage) if (!openings.has(date)) openings.set(date, usable[i - 1]);
  if (openings.size === 0) return null;

  const dates = [...openings.keys()].sort();
  const latest = dates[dates.length - 1];
  const next = new Date(`${latest}T00:00:00Z`);
  while (next <= now) next.setUTCFullYear(next.getUTCFullYear() + 1);
  const src = openings.get(latest)!;
  return {
    pastOpenings: dates,
    nextExpected: next.toISOString().slice(0, 7),
    source: {
      url: src.url,
      title: `Keenable Time Machine: copy captured ${src.acquiredAt?.slice(0, 10) ?? "earlier"}`,
      quote: src.snippet.replace(/\s+/g, " ").slice(0, 300),
    },
  };
}
