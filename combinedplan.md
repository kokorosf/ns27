# Combined plan: Alex + Koko + Oliver

Written 3 December 2026, about 11:30, from `alexidea.md`, `kokoideas.md`, `oliverplan.md` and `PROJECT_CONTEXT.md`. Where the files disagree, this one picks a side and says why. Items marked **Team: decide** still need a yes. Once the team agrees, fold the decisions into `PROJECT_CONTEXT.md`, because that is the file coding agents follow.

## The product in one paragraph

Paste a startup's website. **Free:** a short list of open and upcoming calls that fit, opening with a line that shows how thorough the search was. **One credit (€5):** the verdict card for one call. It shows each rule quoted word for word from the funder's page and marked pass, fail or unclear; last round's funnel with the rate at each stage; the past winners most like this company and what they did to win; effort in hours with the working shown; € per hour of writing; and the effective deadline next to the stated one. Keenable supplies every fact. CREEM holds the credits, debits one per verdict and reverses the debit when the verdict can't be verified. An AI agent can run the same check and pay from the same credits.

- **Pitch line (Oliver):** "Eligibility tells you if you can apply. Past winners tell you if you should."
- **Opener (Alex, with his updated numbers):** "Funding consultants give every prospect half an hour of free screening. We do it in 20 seconds, with sources."

## Who pays

Success-fee grant consultants first, incubators second. All three files agree. The numbers come from Alex's file:

- CC Advisory charges €120 an hour, €2,850 per application and a 3–5% success fee.
- The free first call is typically 30 minutes (15–60 across about 40 consultancy sites), so about €60 of unbilled time per prospect.
- Tatton Consulting takes on one or two of every ten businesses that approach it.
- Business Finland handled 4,946 applications in 2024 and rejected about a third.
- 44% of Horizon Europe applicants find their application costs disproportionate (Oliver; from a search snippet, so recheck before it goes on a slide).
- Possible first customer: brnsftcapital.com, a Finnish consultancy writing Business Finland applications for AI projects (Oliver).

## Where we win (merged and ranked)

1. **Nordic and national calls, read live from the web** (Alex #1, Oliver #1, Koko 7). GrantMatcher covers national calls only in Spain, Portugal, France and Germany. EUnita found 0 calls for "energy storage". Criteri and Spinbase stop at Horizon. CETP and DUT publish their funnels on their own sites, and Business Finland puts application counts in press releases.
2. **Content nobody shows** (Koko 8): odds at each funnel stage (Koko 1), winners like you turned into advice (Oliver, round 5), effort hours with the working (Koko 2), € per hour (Oliver) and the effective deadline (Koko 4).
3. **One check, credit back if we can't verify it, payable by an agent** (Alex 3–4, Koko 5). Every competitor sells a monthly plan. EUnita's packs aren't on sale yet, and it uses up your report either way.
4. **Quotes checked word for word against the page we fetched** (Alex). Already built in `lib/data/verify.ts`.
5. **One URL to a result** (Koko 9). EUnita needs a signup and a 5-step form before the first report.

**Don't claim:** that matching calls from a website is new (Granter's QuickMatch is free), that past winners and odds for EU programmes are unique (GrantMatcher has them), that we're cheaper than EUnita, or that nobody shows past winners.

## The verdict card

| Section | What it shows | From | Field in `lib/types.ts` |
|---|---|---|---|
| Verdict | Apply / apply with fixes / don't apply, plus one line of advice | All | `recommendation`, `headline` |
| Rules | Each rule quoted word for word with a link, marked pass / fail / unclear. A quote not found on the page is dropped | Alex, Oliver | `rules` |
| Odds | Every stage with its rate, e.g. 453 → 88 (19%) → 35 (40%), 7.7% overall. A stage with no published number is `unclear` | Koko 1 | `odds.stages` (the UI computes the rates) |
| Winners like you | "N of 35 were …", the closest winners, and the pattern they followed | Oliver | `lookalikes`, `winners` |
| Effort | Hours with one line per document (pages, annexes, video), plus extra time when a consortium is required. Show the published range | Koko 2, Oliver round 6 | `effort.hours`, `effort.drivers` |
| € per hour | Amount × success rate ÷ hours | Oliver | `eurPerHour` |
| Effective deadline | Stated vs effective, marked "(derived)" | Koko 4 | **Not in the contract yet**, see below |

Honesty labels on every card (Koko 5, Alex): "(derived)" on anything we calculate, `unclear` on rules we can't check, "not published" where the funder gives no numbers. We never predict a win.

## The free list

- Input: a website URL, nothing else.
- Opens with "N calls checked, M excluded by rules, K shown" (Koko 6), using only numbers our scan really produced.
- Each call shows title, funder, deadline, amount and why it fits. A recurring call that is closed shows "not open yet, expected around June 2027" (CETP).
- **Sort by fit, not by € per hour, today.** `eurPerHour` is a paid field (`PAID_KEYS`), so putting it in the free list would give the verdict away, and it needs odds and hours for every call. Ranking by € per hour stays in the pitch as the "check your whole client list" feature, which `PROJECT_CONTEXT.md` already lists as pitch only. This answers Koko's open question 2.

## Demo

**Company:** the fictional Espoo startup on a Lovable site, with AI that predicts failures in district-heating networks (already decided). Alex's real Finnish companies are dropped because of that decision and the consent rule.

**Call 1: EIC Accelerator Challenge "Climate-Neutral and Smart Cities"** (EU, €50M). It shows we're as good as GrantMatcher on an EU call.

- Verdict: **"Apply with fixes: get a letter of intent from a Mission city."** The rule is quoted from the official page ("strongly encouraged to engage with at least one of the cities … letter of intent"). This replaces "strengthen novelty first", because it's a real quoted rule and novelty isn't.
- Odds: 453 → 88 → 35 (19%, 40%, 7.7% overall). These numbers are for the whole Accelerator round, not the Challenge alone, and the card must say so.
- Effective deadline: stated 20 January 2027 (48 days); effective 17 March 2027, with the short proposal in before the 1 January batch (29 days). Marked "(derived)".
- Effort and value: about 250 hours (published range 120–500), so about €770 per hour (range about €390–1,610).

**Call 2: CETPartnership, Heating and cooling module** (Business Finland funds the Finnish partners). This is the "only we read this" moment.

- Verdict: **"Not open yet, expected June 2027. Don't apply alone: join a research-institute-led consortium (e.g. VTT) with partners from two more countries."**
- Odds: 378 → 121 → 109 eligible → 50 funded (13% overall, 46% of eligible full proposals).
- Winners like you: TRAINING (NTNU-led; Utilifeed, a Swedish AI digital twin for district heating, joined as a partner after a SEK 300,000 Vinnova grant), REBUILT (VTT-led) and NewHeatIntegrated (Fraunhofer-led, with a Finnish partner). Sources in `research/cetp-district-heating-winners.md`.
- Rule it can't meet yet: a transnational consortium is required.

**Alex's Business Finland creative-industries call** doesn't fit a cleantech company, so it stays out of the demo. Keep its numbers (78 applications asking about €23M in 2025, 71 asking about €14M in 2026, €9M a year) as the pitch proof that national calls publish numbers.

**Script (1:30):**

| Time | What we show | What we say |
|---|---|---|
| 0:00 | Title | Opener |
| 0:10 | Paste the URL; the list appears with the funnel line, CETP marked "not open yet" | "One URL, no signup." |
| 0:25 | Open the EIC Smart Cities call; locked card; balance 0; pay with the CREEM test card; credit arrives; card unlocks | "One credit per check." |
| 0:45 | The unclear letter-of-intent rule, the funnel rates, the effective deadline, € per hour | Pitch line |
| 1:05 | The CETP card: winners like you, "join a VTT-led consortium" | "GrantMatcher and EUnita don't cover this call. We read it live." |
| 1:20 | Usage page with the debit and one reversal | "If we can't verify it, the credit comes back. Consultants first, then accountants, banks and any agent that can pay." |

Keep cached copies of both cards in `data/cache/` and a screen recording as backup.

## Cut or pitch only

- **Company financials from the Finnish register** (Alex): cut. The demo company is fictional, so it has no business ID. Pitch: "next, it screens the company's finances first, the way Finnish consultants do."
- **Calls that aren't open yet through Time Machine**: Time Machine still returns 403. CETP shows the yearly pattern from published pages instead (June 2025, June 2026), using the `note` in `lib/data/live/known-calls.ts`.
- **Client list ranked by € per hour**: pitch only (see the free list).
- **"Who fits this call?"** (Alex's reverse search): pitch as the growth path.
- **MCP / agent access**: stretch, Task B6 after 14:30. The CREEM Agentic Marketplace only if CREEM switches it on.
- **Side by side with EUnita** (Koko 10): a slide only, from `research/eunita-check/11-matcher-report-part1.jpg`.
- **What changed since last round**: still cut.

## Pricing

**Decided (Alex agreed, 3 December): €5 per check** (packs 10 for €40, 50 for €150), as already set in `PACKS` in `lib/types.ts`. EUnita's €3.78–5 per report makes €5 the safe anchor, and Alex's €60 of unbilled time per prospect is the value argument: "€5 to skip €60 of free work."

## Contract changes (Team: decide, then change `lib/types.ts` together)

All three are optional fields, so nothing that's already built breaks.

1. **Effective deadline:** add `effectiveDeadline?: { date: string; why: string; source: Source } | null` to `Verdict`, so it stays a paid field. Without this change, put it in `headline` and `effort.drivers` instead.
2. **Funnel line in the free list:** add `checked?: number; excluded?: number` to `ScanResponse`.
3. **Effort range:** no change. `effort.hours` holds the midpoint, and `effort.drivers` carries the range and the per-document working.

## Next steps per track

- **A, data:** known calls `eic-challenge-smart-cities` and `cetp` first; rules through `verify.ts`; odds stages; lookalikes from `research/cetp-district-heating-winners.md` and `research/eic-accelerator-winners-2026-nov.md`; effort drivers per document; cache both cards.
- **B, payments and hosting:** as in the build plan (CREEM credits, checkout, webhook, reversal, Verda). The usage page reads CREEM's `entries`.
- **C, frontend and pitch:** stage rates, effective deadline and honesty labels on the card; the funnel line on the list; the usage page; the EUnita slide; the video.

## Still open

- The three contract changes above.
- Who asks CREEM about the Agentic Marketplace.
- Check GrantMatcher's search for CETP and DUT before claiming it doesn't cover them (Oliver marked this unverified).
- Recheck the 44% figure and any other number from a search snippet before it goes on a slide.
