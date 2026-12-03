# Oliver's plan: grant verdict, "should you apply?"

Working name, change it freely. Arctic Express hackathon, main track (Keenable × CREEM). Written 3 December 2026, about 11:30. Submission is at 18:00.

This file is one of the team's idea files (see also `alexidea.md`). The team will compare them and write one final plan. Facts below are marked with their source and date. "Checked" means someone on the team read the page today; "unverified" means it came from a search snippet or a summary.

## The idea in one paragraph

Paste a startup's website and get a free list of open grant calls that fit. Open one call and pay one credit for a **verdict card**: every eligibility rule quoted from the funder's page with a link and marked pass / fail / unclear, the odds from the last round stage by stage, the past winners that look most like this company, the effort in hours, and expected € per hour of writing. Keenable supplies every fact. CREEM sells the credits; one credit per verdict, refunded if the verdict can't be sourced.

**Pitch line:** "Eligibility tells you if you can apply. Past winners tell you if you should."

## Who it is for

Grant consultants paid on success fees first, incubators second. Every client they take on is unpaid work until a grant is won, so a few euros to check the bet first is cheap. (Alex's file has the strongest numbers on this: CC Advisory charges €120/hour and a 3–5% success fee.)

## What the verdict card shows

```
EIC Accelerator · next cut-off 20 Jan 2027 · up to €2.5M        [1 credit]
─────────────────────────────────────────────────────────────────────
VERDICT: Apply, but fix rule 3 first        € per hour of writing: ~€1,600

Rules (quoted from the funder's page)
 ✓ EU-based SME            "…single SMEs…"                     [source]
 ✓ TRL 5–8                 "…at least TRL 5…"                  [source]
 ? Breakthrough novelty    unclear: no patent or paper found   [source]

Odds, last round    453 applied → 88 interviewed → 35 funded (7.7%)   [source]

Winners like you    N of 35 were Nordic seed-stage cleantech
                    Closest: <company>, <country>, €<amount>, 2026   [source]

Effort              ~120 h (short proposal, full proposal, pitch video, interview)
```

€ per hour = amount × success rate ÷ effort hours. For EIC: €2.5M × 35/453 ÷ 120 h ≈ €1,610. The rule quotes, dates and hours above are placeholders until we run the real pages.

## The edge (updated with today's research)

1. **Past winners next to the open call, plus "winners like you".** None of the tools we checked (Granter, EUnita, Cleantech for Europe) names past winners of a call or compares them with your company. Alex found two tools that show past winners for Horizon projects only (Criteri, Spinbase).
2. **Current odds by stage, sourced.** EUnita shows raw EIC counts on one call page; Cleantech for Europe shows success rates from 2014–2022. Nobody turns current numbers into odds on a decision card.
3. **One number to decide with: € per hour of writing.** Nobody we checked estimates effort in hours or ranks calls by value.
4. **Every claim has a link, and unverified claims are refunded.** That matches EUnita's bar (rules cited by page) and beats Granter's marketing pages, which show no sources.
5. **Pay per check.** Granter is subscription only. *But EUnita already lists per-report credit packs (€3.78–5), so pricing alone is not our edge; the content of the card is.*

What is **not** an edge: matching calls from a website (Granter's free QuickMatch does it), deadline alerts and AI drafting (standard everywhere), and "every claim has a source" on its own.

## Competitor research (checked 3 December 2026)

### Granter Grants Radar: https://granter.ai/grants-radar

- **What it does:** monitors regional, national and EU calls daily, checks eligibility "criterion by criterion", explains why a call fits, alerts before deadlines. Four steps on the page: "Monitor, Check eligibility, Get alerts, Decide".
- **Price:** €100/month, up to 3 users and 3 projects (pricing page). Their AI Grant Consultant plan is €1,500/year + success fee and includes drafting. **QuickMatch is free: "Just enter your company website"**: so our free call list is the same as their free tier.
- **Not shown on their pages:** past winners, success rates, effort estimates, source links for rules. (Caveat: the logged-in app was not checked.)
- **Coverage:** "regional, national and European". No country list or call count published.
- Granter raised €1.6M in November 2026 (tech.eu).

### EUnita: https://www.eunita.eu

Full check with screenshots in `research/eunita-competitor-check.md`. Short version:

- **Matcher:** checks eligibility and "subject fit" (scores like 4/5), rules in EUnita's own words. No past winners, no effort hours, no value ranking. Says no score is a chance of being funded.
- **Open-call pages:** rules cited by Work Programme page; raw EIC selection counts (453 → 88 → 35) shown under "Risks to weigh", not as odds.
- **Price:** Free (1 report/month), Starter €35, Pro €100, **Agency €249/month "for consultants & agencies"** (100 reports, multiple client profiles). Credit packs "without a subscription". **All paid plans "Available soon"**: none can be bought today.
- **Who:** EUNITATECH S.R.L., Bucharest, Romanian focus, 111 open calls analysed. Also sells consultancy (cascade funding, audit readiness). No API or agent access mentioned.
- **Takeaway:** EUnita targets consultants with per-report credits, the same customer and price shape as us. Our difference must be the card's content: winners, odds, hours, € per hour.

### Cleantech for Europe explainer: https://www.cleantechforeurope.com/explainers/find-eu-funding-for-your-clean-technology

- **What it is:** a static guide plus a 5-question quiz (who you are, location, sector, TRL, grant/equity/debt) that lists programmes that "might fit". Publisher: Cleantech for Europe. Undated, probably 2022 (unverified).
- **Programmes it lists for cleantech:** EIC Accelerator (grant up to €2.5M + equity up to €15M), EIC Transition (€2.4M), EIC Pathfinder (€3M), Eurostars, Horizon Cluster 5 (Climate, Energy, Mobility), Innovation Fund, LIFE, EIT Climate-KIC and InnoEnergy, EIB venture debt, and more.
- **Success rates it shows (old):** EIC Pathfinder c. 6.5%, EIC Transition c. 14.4% (first call), Eurostars 29%, Horizon Clusters c. 12% (H2020), ERC Starting 16% (2022). Many fields blank.
- **Pain points it shows that we solve:** most entries have no eligibility rules, amounts or TRL ranges; odds are years old and not comparable; no dates; everything links out. It names no source for past winners.
- **Useful for us:** proof that an industry body thinks "which EU fund fits my clean tech?" needs a tool, and a ready list of cleantech programmes for our sample company. Best fits for it: EIC Accelerator, EIC Transition, Eurostars, Cluster 5.

## How we use each sponsor

| Company | Use? | What for |
|---|---|---|
| **Keenable** (required) | Yes | `fetch` the company site; `search` funders' pages; **SELECT** for rules and winners tables with sources; **Time Machine** for "this call opens every March" |
| **CREEM** (required) | Yes | Credit packs at hosted checkout, webhook, one credit per verdict, refund when unverified |
| **Anthropic Claude** | Yes | Compare company with rules and winners, estimate effort |
| **Verda** | Yes, small | Host the app (public HTTPS URL for CREEM's webhook); enters the Verda challenge. Verda's own models only if time allows |
| **Lovable** | Yes | Only for the sample company website |
| **boat, Framer, AWS/Kiro** | No | Don't fit the product |

### Sponsor API facts we checked in the docs today

- **Keenable Time Machine** is Early Access and must be switched on per organisation; until then every call returns 403 "Feature not enabled" (Alex confirmed the 403 with our key). Endpoints `/v1/time-machine/search`, `/fetch`, `/versions`, parameter `as_of` (RFC 3339). Ask at the 11:30 workshop.
- Normal `/v1/search` has `query_time`, which only hides pages found after a date. **It is not Time Machine.**
- **Keenable SELECT** is MCP only, at `https://select.keenable.ai/mcp`, about $0.10 per query. No REST endpoint, so the server calls it as an MCP client. Alex's test: 10 of 11 winners profiled in 26 s for $0.10.
- **CREEM credits:** the public docs only document credits through CREEM's Convex component; no REST credits endpoint found. Plan: our own SQLite ledger is the source of truth, and CREEM does products, checkout, webhook and checkout lookup. Ask CREEM staff whether a REST credits API exists.
- **CREEM checkout:** `POST https://test-api.creem.io/v1/checkouts` with `product_id`, `request_id`, `success_url`, `metadata`; response has `checkout_url`. Webhook header `creem-signature` = HMAC-SHA256 hex of the raw body. Event `checkout.completed`.

## Demo

- **Company:** a fictional sample startup with a Lovable site: Finnish, Espoo, seed stage, 8 people, AI that predicts failures in district heating networks, TRL 6, pilot with two utilities. Footer says it's a sample made for a hackathon. Calls, rules, odds and winners are real.
- **Calls:** EIC Accelerator (453 → 88 → 35, next cut-off 20 January 2027 per Alex) and one Finnish call.
- **Flow:** paste URL → list of calls → open EIC → locked card → buy credits with a CREEM test card → unlock → card. Cached copy for bad wifi.

## Build plan

The detailed, task-by-task plan (shared types, endpoints, tests, owner per task) is in `docs/superpowers/plans/2026-12-03-grant-verdict.md`. In short:

- **Task 0 (30 min, one person):** Next.js skeleton, shared types, mock data, stub endpoints. Everyone pulls and builds in parallel.
- **A, data:** Keenable client, scan, verdict (rules, odds, winners like you, effort), offline cache, Time Machine if enabled.
- **B, payments + hosting:** credit ledger, paid verdict endpoint, CREEM checkout + webhook + return-page fallback, Verda hosting.
- **C, frontend + pitch:** Lovable site, screens, integration run, video, submission.
- Checkpoints: 13:30 full flow on one laptop, 14:00 on Verda, 16:00 feature freeze, 17:45 submit.

## Pricing

- 1 credit €5, 10 for €40, 50 for €150.
- Anchors: Granter €100/month; EUnita €3.78–5 per report (not on sale yet); a consultant's hour €120 (CC Advisory, from Alex).

## Compared with Alex's idea (for the merge)

**Same:** consultant customer, one paid check with quoted rules, odds and past winners, refund when unverified, Keenable for every fact, CREEM credits, EIC as a demo call, agent access as a later step.

**Different:**

| Topic | Oliver | Alex | My suggestion |
|---|---|---|---|
| Input | Company URL → free call list → pick one | Company + call URL | Keep both: the call list is free and quick, but don't pitch it (Granter's QuickMatch does it) |
| Company financials | None | Finnish company register + financial health (SME status, "company in difficulty") | **Take Alex's.** Concrete, unique for Finland, and consultants screen this first |
| Winners | "Winners like you" comparison | Past winners list | **Take mine.** It's the most memorable thing on the card |
| Value number | € per hour of writing | None | **Take mine** |
| Quote checking | Every claim needs a source URL | Every quote must appear word for word in the fetched page | **Take Alex's,** stricter and easy to build |
| Demo company | Fictional sample (consent rule) | Real Finnish companies ("a judge can name one") | **Team decision.** The register lookup needs a real business ID; public data, but check the "never use data without consent" rule |
| Price | €5 per check, packs | €10 per check | Team decision. EUnita's €3.78–5 makes €5 the safer anchor; Alex's €60–120 of saved consultant time supports €10 |
| CREEM on screen | Balance + unlock | Usage page with every debit and refund | **Take Alex's** usage page: shows CREEM working |
| Finnish demo call | Not chosen | Business Finland creative industries: 78 applications asking ~€23M (2025), 71 asking ~€14M (2026), €9M/year | **Take Alex's** numbers, already found |

## Weak spots

- Winners-like-you needs a real winners list per call; Business Finland has no per-call winners list (Alex), so it works for EIC first.
- Effort hours are an estimate from page limits and steps, not measured. Show them as an estimate.
- Time Machine may not be enabled today; the recurring-call idea then becomes a pitch line.
- Our free call list is the same as Granter's free tier.
- EUnita already targets consultants with per-report credits.

## Open questions for the team

1. Fictional sample company or real Finnish companies with register data?
2. €5 or €10 per check?
3. Does the free call list stay in the demo, or do we start from company + call like Alex?
4. Who asks Keenable (Time Machine) and CREEM (REST credits, Agentic Marketplace) today?
