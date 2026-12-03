import * as z from "zod/v4";
import { FeatureNotEnabled, timeMachineFetch, type FetchedPage } from "@/lib/keenable";
import { extractJson } from "@/lib/llm";
import type { RoundChanges } from "@/lib/types";
import { quoteAppears } from "../verify";
import { pastEditions, type CallRef } from "./recurring";

// "What changed since last round": last year's rules, read with Keenable Time Machine, against this year's.
// Where the old page is found (in order): the same URL as it was a year ago; the URL with last year's year in it;
// the earlier edition Time Machine's search found (recurring.ts). Every change must quote the page it comes from.

const ChangesSchema = z.object({
  items: z.array(
    z.object({
      kind: z.enum(["new", "removed", "changed"]),
      text: z.string().describe("the change in plain words, under 20 words"),
      quoteNow: z.string().nullable().describe("exact words from a CURRENT page (new or changed); null for removed"),
      quoteBefore: z.string().nullable().describe("exact words from the PREVIOUS page (removed or changed); null for new"),
    }),
  ),
});

export async function changesSinceLastRound(call: CallRef, currentPages: FetchedPage[], now = new Date()): Promise<RoundChanges | null> {
  const yearAgo = new Date(now.getTime() - 365 * 24 * 3600 * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
  const previous = await findPrevious(call, currentPages, yearAgo).catch((err) => {
    if (!(err instanceof FeatureNotEnabled) && process.env.DEBUG_VERDICT) console.warn("[changes]", err);
    return null;
  });
  if (!previous?.content) return null;

  const current = currentPages.map((p, i) => `CURRENT PAGE ${i + 1}: ${p.finalUrl}\n"""\n${p.content.slice(0, 20_000)}\n"""`).join("\n\n");
  const out = await extractJson(
    `Compare the eligibility rules and conditions of this funding call with the previous edition.
CALL: ${call.title} (${call.funder})

PREVIOUS PAGE (Keenable Time Machine copy captured ${previous.capturedAt?.slice(0, 10) ?? "about a year ago"}): ${previous.url}
"""
${previous.content.slice(0, 20_000)}
"""

${current}

List up to 6 changes that matter to an applicant: who may apply, amounts and budget, deadlines and stages, required documents or partners, scope. Ignore wording, layout, dates of events and anything not about the rules. Quote exact words: quoteNow from a CURRENT page, quoteBefore from the PREVIOUS page. If nothing that matters changed, return no items.`,
    ChangesSchema,
    { effort: "low", timeoutMs: 90_000 },
  );

  const items = out.items.filter((c) => {
    const nowOk = c.quoteNow ? currentPages.some((p) => quoteAppears(c.quoteNow!, p.content)) : c.kind === "removed";
    const beforeOk = c.quoteBefore ? quoteAppears(c.quoteBefore, previous.content!) : c.kind === "new";
    return nowOk && beforeOk;
  });
  return {
    previousUrl: previous.url,
    previousCapturedAt: previous.capturedAt,
    items: items.map((c) => ({ kind: c.kind, text: c.text, quoteNow: c.quoteNow, quoteBefore: c.quoteBefore })),
  };
}

interface Previous { url: string; content: string | null; capturedAt: string | null }

async function findPrevious(call: CallRef, currentPages: FetchedPage[], yearAgo: string): Promise<Previous | null> {
  const lastYear = String(new Date(yearAgo).getUTCFullYear());
  const thisYear = String(Number(lastYear) + 1);
  const candidates: string[] = [];
  for (const p of currentPages) {
    candidates.push(p.url);
    for (const y of [thisYear, String(Number(thisYear) + 1)]) {
      if (p.url.includes(y)) candidates.push(p.url.split(y).join(String(Number(y) - 1)));
    }
  }
  const unique = [...new Set(candidates)].slice(0, 10);
  const copies = await timeMachineFetch(unique, yearAgo, 25_000);
  const hit = copies.find((c) => c.content && c.content.length > 500);
  if (hit) return { url: hit.url, content: hit.content, capturedAt: hit.acquiredAt };

  // Year-specific URLs with a new slug: use the earlier edition Time Machine's search found.
  const editions = await pastEditions(call);
  if (!editions) return null;
  const [old] = await timeMachineFetch([editions.source.url], yearAgo, 25_000);
  return old?.content ? { url: old.url, content: old.content, capturedAt: old.acquiredAt } : null;
}
