# FINAL PLAN: grant verdict

> **Read this first (16:40).** This is the build plan as the team wrote it at 11:40, and its status lines (such as "Status at 11:45" below) date from then. For what was built, how to run it and where everything is, read [`README.md`](README.md). The pitch is [`PITCH.md`](PITCH.md), which replaces the demo script in section 6. Hosting and the Verda write-up are in [`deploy/README.md`](deploy/README.md), and the Agentic Marketplace work (Task B6) is in [`deploy/marketplace.md`](deploy/marketplace.md).

Merged from `alexidea.md`, `oliverplan.md` (through research round 13), `kokoideas.md` and `research/`. Written 3 December 2026, about 11:40 EET. Build from this file. Part 1 is the plan; **Part 2** (at the bottom) has the task-level build detail (types, endpoints, tests). This file replaces `PROJECT_CONTEXT.md` and the old `docs/` build plan: hackathon rules, the sponsor API reference and the dropped ideas are in sections 11–14.

**Fact labels.** **[checked]** means a teammate read the source page today. **[unverified]** means it came from a search snippet, a summary or an unofficial site, so recheck it before it goes on a slide. **[derived]** means we calculated it from checked facts. **[assumption]** means our own guess. Anything unlabelled is a product decision, not a fact.

**Status at 11:45.** Alex's Task 0 scaffold (Next.js 16.5, shared types, mocks, stub routes, vitest) is on `origin/alex-branch` (commit `7e74108`) and **not merged into `main` yet**. First action: Alex merges it into `main` and everyone pulls (decision 1).

**Alex's `combinedplan.md`** (on `alex-branch`, about 11:30) reached the same product, card, demo calls and cuts. This file adopts its call ids (`eic-challenge-smart-cities`, `cetp`), demo order (EIC unlock first, then CETP), opener, contract shapes and the €5 price Alex agreed. It adds owners, a timeline, scope sized to 16:00, risks and the build-plan changes. It mentions `lib/data/verify.ts` and `lib/data/live/known-calls.ts`, which are **not pushed yet**. Agents should follow one file: see decision 8.

---

## 1. Product and pitch line

A grant consultant pastes a startup's website and gets a free list of open (or soon-to-reopen) funding calls that fit, then pays one CREEM credit to open the **verdict card** for one call. The card shows every eligibility rule quoted word for word from the funder's page, marked pass / fail / unclear; the odds from last round, stage by stage; the past winners most like this company and what they did to win; the effort in hours, with the working shown; the effective deadline; and expected € per hour of writing. Keenable supplies every fact, read live from funders' pages, press releases and PDFs, including the Nordic and national calls that database-built tools don't cover. CREEM sells the credits and refunds any verdict we can't source. An AI agent can buy and run the same check.

**Pitch line:** *"Eligibility tells you if you can apply. Past winners tell you if you should."*

**Opener (Alex):** *"Funding consultants give every prospect half an hour of free screening. We do it in 20 seconds, with sources."* The free first call is typically 30 minutes (15–60 across about 40 consultancy sites) **[checked by Keenable SELECT, quotes verified by the tool, not opened by hand]** (`alexidea.md`).

**Supporting line (for business logic):** *"Consultants charge €490–990 for a funding pre-study, or do it free to win the client. Our check gives them the sourced answer for €5."* (Growflow price list **[checked]**, oliverplan round 8.)

## 2. Customer and pricing

**Customer:** the owner or partner of a small success-fee grant consultancy, then incubators. They screen every prospect before taking them on, and that screening is unpaid or sold cheaply.

| Evidence | Label |
|---|---|
| CC Advisory: €120/hour, €2,850 per application, 3–5% success fee | [checked] (Alex) |
| Growflow: "EU Navigator – nopea esiselvitys" (quick pre-study) €490–990 | [checked] (round 8) |
| Fundwiser sells a "Go/no-go -päätös" (eligibility + go/no-go) and starts with a free 15-min call; claims "12% average success rate", "50+ pages per application" | [checked] page; its own figures are [unverified] |
| grants.fi and CC Advisory offer a free first consultation ("maksuton alkukartoitus") | [checked] (Alex) |
| A 30–60 min free assessment = €60–120 of unbilled time | [assumption] (time per assessment not measured) |
| Business Finland 2024: 4,947 applications, 2,075 rejected, 3,318 funded projects (Results and Impact 2024 PDF, round 8). Alex's annual accounts give 4,946 and about a third rejected | [checked], two sources differ by one; say "about 4,900" |
| Tatton Consulting (UK) takes on 1–2 of every 10 businesses that approach it; Momentum Helsinki reviews "hundreds" of companies a year | [checked by SELECT, not by hand] (`alexidea.md`) |
| ~10,000–15,000 checks a year in Finland alone | [derived] from the line above × 2–3 calls per applicant, our assumption |

**Pricing (decided, Alex agreed per `combinedplan.md`):** €5 per check, sold as packs. `p1` 1 credit €5, `p10` 10 credits €40 (€4/check), `p50` 50 credits €150 (€3/check). This is already in `PACKS` in `lib/types.ts`.

- Anchors: GrantMatcher Advisor €149/month for 25 client profiles, about €6 per client per month **[checked]**; EUnita €3.78–5 per report but **not on sale yet** **[checked]**; Granter €100/month **[checked]**.
- €5 is about 2.5 minutes of a €120/hour consultant **[derived]**.
- **Refund promise on the pricing card:** "Can't verify it? Your credit comes back." EUnita charges the report either way **[checked]** (Koko's idea 5).
- Cost per check: "under €1" is Alex's estimate **[assumption]**; SELECT is about $0.10 per query **[checked]** in the docs.
- Roadmap only: per-client monitoring priced per month (grants.fi sells monitoring at €110/month **[unverified]**).

## 3. The verdict card

Two real calls for the fictional sample company, **Kaukovahti** (https://kokorosf.github.io/kaukovahti/; backup copy at `public/sample-company/index.html`, served by the app at `/sample-company/index.html`). Rule quotes marked `"…"` are filled from the live fetch; the numbers shown here are the real ones.

```
CETPartnership · Heating & cooling module · Finnish partners via Business Finland      [1 credit ✓]
NOT OPEN · opened every year since 2022 · expected next: June 2027 (derived)
─────────────────────────────────────────────────────────────────────────────────────
VERDICT: Don't apply alone. Join a research-institute-led consortium and start partner talks now.

Rules (quoted from the funder's page, each quote checked against the fetched page)
 ✗ Transnational consortium   "…"  no partners found on the company site           [source]
 ✓ SME budget ≥ €100,000      "for SMEs, at least EUR 100,000"                      [source]
 ? Financing secured          "has secured total financing for the duration…"  unclear  [source]
 ✓ Max 36 months              "…"                                                   [source]

Odds, Joint Call 2025   378 pre-proposals → 121 invited (32%) → 109 eligible → 50 funded (13% overall)  [source]

Winners like you   3 funded district-heating projects we found, all led by a research institute, 3 countries each
   Utilifeed (SE), AI digital twin for district heating: partner in TRAINING (CETP 2022, €1.63M);
                   earlier a Vinnova grant of SEK 300,000 (2017–18)                              [source] [source]
   REBUILT (CETP 2023), led by VTT Finland, FI/NO/DE, €2.15M                                     [source]
   Polar Night Energy (FI): Business Finland Tempo grant first, then Business Finland R&D funding  [source]
   Pattern: small national grant first, then an international consortium.
   Next step for you: Business Finland Sprint Grant (open, continuous) before CETP 2027.  (our inference)

Effort   pre-proposal max 10 pages + full proposal (IPR, data management, gender, risk) + consortium work
         ~N h (working shown; hour rates are our assumption)                                       [sources]
```

```
EIC Accelerator Challenge · Climate-Neutral and Smart Cities (€50M) · grant up to €2.5M          [1 credit ✓]
Stated deadline 20 Jan 2027 (48 days) · EFFECTIVE 17 Mar 2027, short proposal before the 1 Jan batch (29 days)  (derived)
─────────────────────────────────────────────────────────────────────────────────────
VERDICT: Apply for 17 March, but get a Mission-city letter of intent first.     ~€770 per hour of writing (derived)

Rules
 ✓ Single SME in an EU or associated country  "a single company classified as a SME, and established within…"  [source]
 ✓ Fits the challenge   "smart energy management to harness the waste heat … via smart thermal networks"         [source]
 ? City commitment      "strongly encouraged to engage with at least one of the cities … letter of intent"
                        unclear: no Mission-city letter found on the company site                               [source]

Odds, whole Accelerator, May–July 2026 cut-off (not the Challenge alone)
              453 full applications → 88 interviews (19%) → 35 funded (40% of interviews, 7.7% overall)  [source]

Winners like you   Last round: 6 of 35 Nordic, 1 Finnish (Carbonaide Oy)                                     [source PDF]
                   All rounds: 63 Finnish companies have won; closest to you: CeLLife Technologies (battery
                   diagnostics, 2025), Geyser Batteries (2025), SKYFORA (weather intelligence, won 2022 and 2026)  [source]
Tip                A similar funded AI-for-energy project (Vinnova 2025-01019, Umeå Energi) was built to meet the
                   EU AI Act's high-risk rules: say how you will.                                                [source]

Effort   short proposal (Part B max 10 pages, 10 slides, 3-min video) → full proposal (20-page form, deck,
         implementation plan, financials, LoIs, FTO) → jury interview
         Published estimates 120–500 h; we use 250 h. €2.5M × 7.7% ÷ 250 h ≈ €770/h (range ~€390–1,610)    [sources]
```

**Fact status of the card numbers:**

- CETP funnel 378 → 121 → 109 → 50 and module 6 in the top three **[checked]**. Business Finland €5M in the module **[checked]**. Yearly openings 2022–2026 **[checked]**. June 2027 is **[derived]**. The CETP news page has a wrong year ("11 June 2026") that contradicts three other sources: cross-check dates.
- CETP rules (≥€100,000 for SMEs, financing secured, 36 months, consortium) **[checked]** on Business Finland's 2026 call page.
- TRAINING, REBUILT, NewHeatIntegrated budgets and leads, Utilifeed's role and Vinnova grant **[checked]**. Polar Night's path, a Business Finland Tempo grant and then Business Finland R&D support **[checked]**, is on Business Finland's case page (oliverplan round 12). The "€4.2M, half Business Finland" figure is only from the company's own site **[unverified]**: keep it off the card. Sprint Grant as the next step is **[our inference]**; the call exists **[checked]**.
- EIC 453 → 88 → 35, 6 Nordic, 1 Finnish **[checked]** (announcement + PDF). Smart Cities text and LoI wording **[checked]** (EIC page). 2027 cut-offs **[checked]** (info-day PDF). Monthly short-proposal batches "with evaluations starting in the first week of each month" and results "within 4 to 6 weeks" **[checked]** (EIC's 16 November announcement). The exact 1 December batch date is from EUnita **[unverified]** but follows from that rule. Effective deadline **[derived]**. 63 Finnish EIC winners and the CeLLife, Geyser and SKYFORA entries are from eiceu.com **[checked]**; matching them to the sample company is our classification.
- EIC effort estimates: 120–200 h (startupik), 300–500 h (grantalist) **[unverified]** (blog posts); 250 h midpoint and €770/h **[derived]**. EIC grant "up to €2.5M" is an upper bound, so €/h is an upper bound too: label it.
- Four rows in the official EIC PDF carry a wrong website (`www.consumers-protection.org`) **[checked]**. The card shows those winners' websites as "unverified".

**Stage rates on the funnel** (Koko's idea 1): show each stage's rate, not only the total, and mark a stage with no published number `unclear`.

## 4. Our edge, honestly

**Not an edge (don't lead with these):** matching calls from a website (Granter's free QuickMatch does it **[checked]**; **AllGrants** by Dealflow does it free from a website for 1,400+ EU and national grants and says it analyses "previous winners" **[checked]**, oliverplan round 9), past winners and odds for **EU programmes** (GrantMatcher shows both, €149/month for consultants **[checked]**), per-report pricing alone (EUnita **[checked]**), deadline alerts, AI drafting, "every claim has a source", Nordic focus as a slogan.

**What is ours, ranked:**

1. **Neutral: we sell only the check, never the writing.** Every competitor is also a consultancy selling its own writing: AllGrants (Dealflow's writers), GrantMatcher ("Work with our experts"), Granter (AI Grant Consultant, €1,500/year + success fee), EUnita (consultancy) **[checked]**, oliverplan round 9. A consultant who screens a prospect with them hands that lead to a competitor. Pitch line: *"Every grant tool is a funnel for its owner's consultancy. We're the one consultants can use without feeding a competitor."* Check any new tool before saying "only".
2. **National and partnership calls, read live from the web.** Coverage map (oliverplan round 11): GrantMatcher national = ES/PT/FR/DE **[checked]**; Granter QuickMatch = Portugal **[unverified]**; EUnita = Romania **[checked]**; AllGrants = multi-country programmes, and a Keenable search found no Business Finland calls **[a signal, not proof]**; eiceu.com = EIC only **[checked]**. **Us: Finland, Sweden, Denmark** (Business Finland, Vinnova, Innovationsfonden) plus CETP and DUT. Whether GrantMatcher covers CETP/DUT is **[unverified]**: say "national calls" in the pitch, not "CETP".
3. **Effort hours, effective deadline and € per hour.** None of GrantMatcher, EUnita or Granter shows hours or value per hour **[checked]**; EUnita shows "Effort: Very high" only **[checked]**. AllGrants says it shows "what it takes to apply" **[checked]** with no hours seen, so don't claim "nobody shows effort"; claim hours and € per hour.
4. **How winners like you got in, not just a list.** "Winners like you joined a VTT-led consortium after a small national grant" turns past winners into a next step. GrantMatcher only adjusts its odds for similarity **[checked]**; AllGrants mentions previous winners without detail we've seen.
5. **Quotes checked word for word against the fetched page** (Alex's rule), **refunded if unverifiable, buyable by an agent through CREEM.** EUnita paraphrases; Granter shows no sources; competitors are subscriptions or free funnels **[checked]**.

If a judge says "this isn't a technical moat": agree. The edge is neutrality, coverage of national calls, the content of the card and the packaging. Each call is profiled once and reused for every later check (Alex).

**Side-by-side slide** (Koko's idea 10): same company, same EIC call. EUnita: "Worth checking, 4/5 subject fit" (screenshot `research/eunita-check/11-matcher-report-part1.jpg`). Ours: funnel odds, hours, €/h, winners, effective deadline.

## 5. Sponsors

| Sponsor | Used for | Notes |
|---|---|---|
| **Keenable** (required) | `POST /v1/fetch`: read the company site and the funder's rules page live, then verify every quote word for word against it. `POST /v1/search`: find calls and result pages on funders' sites. **SELECT** (MCP only, `https://select.keenable.ai/mcp`, tool `select`): winners table from the EIC PDF and CETP project pages, every row with its source. **Time Machine**: only if enabled. | Base `https://api.keenable.ai`, header `X-API-Key` (section 12; A rechecks against `https://docs.keenable.ai/llms.txt`). Time Machine returns 403 "Feature not enabled" for our key **[checked]**: ask at the 11:30 workshop. Alex's SELECT test: 10 of 11 winners in 26 s for $0.10 **[checked]**. `/v1/search`'s `query_time` is **not** Time Machine. |
| **CREEM** (required) | Hosted checkout for credit packs; webhook `checkout.completed`; **Customer Credits API holds the balance**: `credit` on purchase, `debit` per verdict, `reverse` on refund, `entries` for the usage page. Agent access spends the same credit account. | Test mode only: `https://test-api.creem.io`. Calls and fields in section 12 **[checked in docs]**, not yet run against the API (B1 spike). Agentic Marketplace is invitation only **[checked in docs]**: ask CREEM staff. |
| **Claude** (Anthropic) | Company profile from the fetched site; rule extraction and pass/fail/unclear; winners-like-you comparison and the advice line; effort drivers. JSON out, validated with zod. | Model `claude-sonnet-5-5` (`ANTHROPIC_MODEL`). Claude never supplies a fact: it only reads what Keenable fetched. |
| **Verda** (optional challenge) | Host the app on a CPU instance with Caddy + sslip.io, giving CREEM's webhook a public HTTPS URL. `deploy/README.md` doubles as the Verda challenge write-up. | Inference API (open-weight model) only if time allows. Check `https://docs.verda.com` for the base URL. |
| **Lovable** | Only the fictional sample company's one-page site. | Footer: "Sample company made for a hackathon demo." |
| **boat** | Not used. | Also Framer, AWS/Kiro: not used. |

## 6. Demo script (90 seconds, pitch included)

> Replaced by [`PITCH.md`](PITCH.md), the timed script for the final UI. Kept here as planned at 11:40.

**Setup before going on stage:** hosted app on Verda (or localhost with `DEMO_OFFLINE=1` ready in a second terminal); balance 0; one earlier reversal already on the usage page from rehearsal; CREEM test checkout tab warm.

| Time | Screen | Call behind it | Say |
|---|---|---|---|
| 0:00 | Title | – | Opener: "Funding consultants give every prospect half an hour of free screening, or charge €490–990 for a pre-study. We do it in 20 seconds, with sources." |
| 0:10 | Paste the sample company URL, click "Check grants". The list opens with "N calls checked, M excluded"; CETP shows "not open yet, expected around June 2027" | `POST /api/scan {url: SAMPLE_COMPANY_URL}` → Keenable fetch + search, Claude profile | "One URL, no signup. The list is free." |
| 0:25 | Open EIC Smart Cities → locked card, balance 0 → "Unlock for 1 credit" → 402 → Buy 10 credits → CREEM test card → return → balance 10 → unlock | `POST /api/calls/eic-challenge-smart-cities/verdict` → 402; `POST /api/checkout {pack:"p10"}` → CREEM checkout; webhook `checkout.completed` → CREEM `credit` 10; verdict route → CREEM `debit` 1 | "One credit per check, paid through CREEM." |
| 0:45 | EIC card: the unclear letter-of-intent rule with its quote, funnel rates, effective deadline, € per hour | live Keenable fetch of the rules page + quote check | "Stated deadline 20 January; effective 17 March. Eligibility tells you if you can apply. Past winners tell you if you should." |
| 1:05 | Back to the list → CETP → unlock (balance 9) → winners like you, "join a VTT-led consortium" | `POST /api/calls/cetp/verdict` → CREEM `debit` 1 | "Last round 378 in, 50 funded, and every winner like you joined a research-institute-led consortium. GrantMatcher and EUnita don't cover this national call. We read it live." |
| 1:20 | Usage page: two debits and the rehearsal reversal | `GET /api/credits` → CREEM `balance` + `entries` | "If we can't verify it, the credit comes back. Consultants first, then accountants, banks and any agent that can pay." |

The reversal on the usage page comes from a rehearsal run against a call whose rules page we can't verify, done before the pitch. **Don't stage a fake failure live.**

**Q&A ammo:** "AllGrants is free" (free because it feeds Dealflow's writing team; we sell only the check, so consultants can use us); "what about the Innovation Fund SME call published today?" (open its card live: the €2.5M capex floor fails for a software company, so "don't apply", which saves the consultant a wasted lead); GrantMatcher (EU yes, national no, subscription); "checks are free today" (free for the client, not the consultant); "how do you know it's right" (we don't predict; quotes are checked, odds are published numbers, gaps say "not published"); "why Keenable" (JavaScript pages, PDFs, Finnish, 11 sites in 6 s **[checked]**); Horizon Europe interim evaluation: 32% find applying more burdensome than H2020, 48% spend >10% of budget on admin (**[unverified]**, from upsmart.digital's report of SWD(2025) 110; don't use the "44%" figure).

## 7. Scope (now → 16:00 freeze)

### Must have (the demo breaks without it)

1. **Merge Task 0** from `alex-branch` into `main`.
2. **Seed data** `data/seed/` from `research/`: the call catalogue, five real calls (oliverplan rounds 12–13): EIC Smart Cities; CETP Heating & cooling; **Business Finland Sprint Grant** (open, continuous; €75–100k at 75%; the sample company passes every rule → paid verdict "apply"); **EU Innovation Fund SME call IF26** (published 3 Dec 2026, €200M, capex €2.5–20M, deadlines end of March and end of September 2027 → paid verdict "don't apply", capex floor); DUT 2026 (closed 17 Nov 2026 → free list says "expect DUT 2027 around September 2027 (derived)"). **Verdicts stay behind the paywall:** the free list shows only title, funder, deadline, amount, fit reason and open / not-open status, never the recommendation (hard rule 4)., each call's odds with source, its yearly-opening history, its documents list for effort, and the winners tables (EIC 35, CETP district-heating projects, Nordic national winners). Every row keeps its source URL.
3. **Live scan:** Keenable fetch of the sample site → Claude profile → match against the seeded catalogue (plus Keenable search as a bonus, should-have 3) → free list with `fitReason` and the recurring badge.
4. **Live verdict:** Keenable fetch of the call's rules page → Claude extracts rules with exact quotes → **quote check** (normalised whitespace and case; a rule whose quote isn't in the page is dropped or marked `unclear`) → pass/fail/unclear for the company. Odds and winners from seed, winners-like-you advice from Claude, effort from the documents list, €/h.
5. **CREEM:** test products p1/p10/p50, checkout, webhook (signature, event ids stored, one grant per checkout), credit account, debit per verdict, `reverse` on refund, return-page fallback.
6. **Screens:** scan + free list, card locked/unlocked (funnel with stage rates, rules with quote and link, winners like you, effort with working, recommendation and headline), buy-credits page, **usage page** with balance and CREEM entries.
7. **Offline cache** for the sample URL: scan + CETP + EIC verdicts in `data/cache/`, so `DEMO_OFFLINE=1` runs the whole flow.
8. **Submission:** 2-minute video, README with credits, description.

### Should have (in this order, only after the 13:30 checkpoint)

1. **Effective deadline** on the EIC card, labelled "(derived)", with the batch rule and its source.
2. **Verda hosting** so the webhook fires live (the return-page fallback covers the demo without it).
3. "**N calls checked, M excluded**" line on the free list (Koko's idea 6).
4. **SELECT live** for the winners table (falls back to seed).
5. **Agent access:** `POST /api/v1/verdict` with `x-api-key`, spending the same CREEM credits; an MCP tool if time allows. Agentic Marketplace listing only if CREEM switches it on.
6. **Time Machine** proof of recurrence, only if Keenable enables it by about 13:00. Without it the recurring badge still works from published call pages.
7. EUnita side-by-side slide (C, pitch material, cheap).

### Cut (pitch as next steps or don't mention)

- Finnish company register and financial-health flags (Alex): the sample company is fictional, so there is no business ID to look up. **Next step** in the pitch.
- Business Finland funding-database CSV import (Keenable can't read it; manual download and loader). Next step.
- Ranking the free list by € per hour (Koko's idea 3): odds are often `unclear`. Next step.
- Checking a consultant's whole client list at once; monitoring; logins, roles, workspaces; "what changed since last round"; AI drafting; subscriptions; New/Interested/Applied pipeline (all on the dropped list).

## 8. Who does what

Owners (re-split at 11:55 to match the work actually done; Oliver agreed): **A = Alex** (has built most of Track A on `alex-branch`: Keenable client, live scan, live verdict with checks, `known-calls.ts`, cache script, plus a working card page), **B = Oliver** (nobody had started CREEM), **C = Koko** (sample site, splitting Alex's page into locked and unlocked card, credits and usage pages, slides, video). The column headers below are tracks; read A = Alex, B = Oliver.

| Time | A: data (Keenable + Claude) | B: payments + hosting (CREEM + Verda) | C: frontend + pitch |
|---|---|---|---|
| 11:40–12:00 | Pull merged `main`. Keenable workshop at 11:30: Time Machine on, SELECT over MCP confirmed | Merge `alex-branch` → `main`. B1 CREEM spike: products, credit account, credit/debit/reverse/entries with curl | C1 Lovable sample site (name checked as not a real company), set `SAMPLE_COMPANY_URL` |
| 12:00–13:30 | A1 seed data from `research/`; A2 Keenable client + live scan; A3 live verdict with quote check | B2 credits wrapper + paywalled verdict route; B3 checkout + webhook; B4 return-page fallback | C2 scan screen; C3 verdict card (locked/unlocked), against mocks |
| **13:30** | **Checkpoint: the full flow works end to end on one laptop**: live data for at least the EIC call (`eic-challenge-smart-cities`), CREEM test card, credit debited | | |
| 13:30–16:00 | A4 winners-like-you advice + effort + effective deadline; A5 offline cache; SELECT live; A6 Time Machine if enabled | B5 Verda hosting (target 14:30); usage-page data; B6 agent endpoint | C4 credits + return + usage pages; C5 integration pass (live and `DEMO_OFFLINE=1`); slides |
| **16:00** | **Feature freeze.** Fixes only. A records a rehearsal run that produces one refund | B checks the hosted flow with a fresh test card | C6 video (record from 16:00, dinner 16:30–17:30), README, description |
| **17:45** | | | **Submit** (C): YouTube link, description, repo. Post the Verda summary in Verda's Discord |
| 18:15 | Pitch (C presents, A drives the laptop) | | |

**Interfaces between tracks:** only through `lib/types.ts`, `lib/data/index.ts` (`scanCompany`, `buildVerdict`) and the API response shapes. Changes to the contract are additive and announced in the team chat (see the plan file's "Changes from the merge").

## 9. Risks and fallbacks

| Risk | Fallback |
|---|---|
| Wifi or a live API fails during the pitch | `DEMO_OFFLINE=1` runs scan and both verdicts from `data/cache/`; screen recording of the full flow as last resort |
| CREEM Customer Credits API doesn't work in test mode or needs a customer we don't have yet | B1 finds out by 12:00. Fallback: a SQLite ledger behind the same `lib/credits/ledger.ts` functions; CREEM still does checkout and webhook. Say so honestly if asked |
| Webhook can't reach localhost | Return-page fallback (`/api/checkout/confirm`) grants the credits; Verda hosting fixes it properly |
| Keenable fetch of a funder page is slow or empty | Rules for the two demo calls are cached; the verdict route refunds on any failure |
| Claude extracts a quote that isn't on the page | Quote check drops it or marks the rule `unclear`; zero sourced rules → refund |
| Time Machine stays disabled | Recurring badge comes from published yearly call pages (CETP 2022–2026 **[checked]**); Time Machine goes on the next-steps slide |
| SELECT over MCP is awkward from the server | Seeded winners tables (pulled with Keenable today, with sources); SELECT shown in the video or pitched |
| Wrong date in a source (CETP "11 June 2026") | Cross-check dates against two sources; card shows the source link |
| A judge asks about GrantMatcher | Say it first: "GrantMatcher does this for EU programmes. National calls, effort and € per hour aren't covered." |

## 10. Decisions to confirm now

1. **Merge `alex-branch` into `main` now** and build on Alex's Task 0. *Recommend yes:* it matches the contract in the plan.
2. **Owners (re-split 11:55):** A Alex, B Oliver, C Koko. Oliver agreed; Alex and Koko to confirm (see section 8).
3. **Price: €5 per check**, packs €5 / €40 / €150. *Already decided* (Alex agreed in `combinedplan.md`); Oliver and Koko only need to nod.
4. **Demo calls: EIC Smart Cities (unlocked first) + CETP Heating & cooling (the national-coverage moment)**, ids `eic-challenge-smart-cities` and `cetp`. Sprint Grant (`bf-sprint-grant`) and IF26 SME (`if26-sme`) are also on the list (section 7). *Recommend yes* (same as `combinedplan.md`): creative industries doesn't fit a cleantech company, so keep its numbers (78 → 71 applications) as pitch proof only.
5. **Fictional sample company** (district-heating AI, Espoo), so the register and financials feature is cut. *Recommend fictional:* the consent rule and the demo's safety outweigh "a judge can name the company".
6. **Keep the free call list** as the entry point, but don't pitch it as the edge. *Recommend yes:* it's one URL to a result (Koko's idea 9) and sets up the paywall.
7. **Contract changes (additive):** `Verdict.effectiveDeadline?: {date, why, source} | null` (added to `PAID_KEYS`), `ScanResponse.checked?` and `excluded?`, `CreditsResponse {balance, entries}` for the usage page; effort range and working go in `effort.drivers`. *Recommend yes:* Alex's shapes plus the usage-page response.
8. **One plan file for agents:** keep `FINAL_PLAN.md` and point `combinedplan.md` at it when `alex-branch` is merged. *Recommend yes:* two plans will drift.
9. **Seed + live hybrid:** live Keenable fetch for the company and rules pages, seeded odds and winners from today's research, SELECT live as should-have. *Recommend yes:* it keeps the 13:30 checkpoint realistic while every fact still comes from Keenable with a source.
10. **Lead the business case with neutrality** (research round 9): keep the pitch line, and add "we sell only the check, never the writing" as the reason consultants pick us. *Recommend yes.*

## 11. Hackathon rules and submission

- **Main track:** CREEM and Keenable must both be central to the product. Only the main track counts toward the top 40.
- **Judging (20 points each):** technical execution, CREEM + Keenable integration, business logic (would someone pay, does the pricing make sense), creativity, demo (does it run).
- **Submit by 18:00:** a 2-minute demo video on YouTube, a short description and a public GitHub repo. Round 1 pitches start at 18:15: 1:30 for pitch and demo, then 1:30 of Q&A.
- **Rules:**
  - Build everything during the event, with no commits from before it.
  - Credit open-source libraries, APIs and models.
  - Use sponsor APIs according to their terms.
  - Never use data without consent.
- **Optional Verda challenge:**
  - A Verda service must run part of the solution.
  - Document how we went from idea to prototype, and why we picked each Verda product.
  - Post a link to that summary in Verda's Discord channel.

## 12. Sponsor API reference

Checked against the live docs on 3 December unless marked otherwise; recheck before relying on a detail (`CLAUDE.md` rule 7).

### Keenable (data)

- It reads the company site (fetch), finds calls on funders' own pages (search), and extracts rules, past results and winners.
- The team tested it: it returned all 11 winners of one EU call in about 2 seconds.
- **SELECT:** turns a question into a table built from many pages, with every row linked to its source page. Use it for rules and winners. It is **MCP only** at `https://select.keenable.ai/mcp` (tool `select`, a read-only DuckDB-style query using `WEB_SEARCH(...)`, `WEB_FETCH(...)` and `SEM_EXTRACT...` functions; auth with `X-API-Key`). There is no plain REST endpoint with an API key, so the app must call it as an MCP client. About $0.10 per query. Docs: https://docs.keenable.ai/select.md
- **Time Machine:** reads pages as Keenable captured them at a past moment. **Early Access: it returns 403 "Feature not enabled" until Keenable turns it on for our organization** (ask at the 11:30 workshop, or email support@keenable.ai with the `request_id` from the 403). Endpoints: `POST /v1/time-machine/search`, `/v1/time-machine/fetch` (up to 10 URLs) and `/v1/time-machine/versions` (lists captured versions of a URL); time parameter `as_of` as a full RFC 3339 timestamp, e.g. `2025-03-01T00:00:00Z`. Planned uses: show that a call recurs every year, and what changed since last round. If it isn't enabled by about 13:00, pitch these as next steps. Docs: https://docs.keenable.ai/api-reference/time-machine.md
- **Not Time Machine:** normal `/v1/search` takes `query_time`, which only hides pages Keenable found after that date. It does not return old versions of pages. `/v1/fetch` has no date parameter.
- **API:** base URL `https://api.keenable.ai`, header `X-API-Key`, endpoints `/v1/search` and `/v1/fetch`, MCP endpoint `https://api.keenable.ai/mcp`. Docs are at https://docs.keenable.ai (add `.md` to any page for markdown). Check these details against the docs before relying on them.

### CREEM (payments)

- Customers buy prepaid credits at a hosted checkout. One verdict check costs one credit, about €5.
- The credit is refunded automatically if we can't verify the verdict, for example when no source is found for the rules.
- An AI assistant can call the same check through the API or an MCP tool and pay with the same credits.
- **Credits (corrected 3 December, about 11:20, after reading the docs):** CREEM **does** have a REST Customer Credits API, so **CREEM holds the credit balance** (an earlier note here said it didn't; that was wrong). Docs: https://docs.creem.io/features/customer-credits/introduction.md, `/accounts.md`, `/transactions.md`. Test mode base URL `https://test-api.creem.io`.
  - `POST /v1/customer-credits/accounts` `{customer_id, name?, unit_label?, initial_balance?}` → `{id: "cca_…"}`. Needs a CREEM `customer_id` (from the first `checkout.completed`).
  - `POST /v1/customer-credits/accounts/{id}/credit` and `/debit` `{amount: "1", reference, idempotency_key}` (all three required; amount is a string). A debit below zero returns `insufficient_balance`. Same key + same body = original result (`X-Idempotent-Replay: true`); same key + different body = 409.
  - `POST /v1/customer-credits/accounts/{id}/reverse` `{transaction_id}`: refund a debit. Idempotent.
  - `GET /v1/customer-credits/accounts/{id}/balance` → `{balance: "300"}`; `GET …/entries?limit=50` gives the history for a usage page.
  - Webhooks `credits.granted` and `credits.consumed` exist.
  - **Tested against the test API at 11:59 on 3 December (B1 spike, all passed):** `POST /v1/customers {email, name}` creates a customer without a checkout (→ `cust_…`); create account → 201 `cca_…`; credit 10 → 201; the same idempotency key again → 201 with `x-idempotent-replay: true`, not added twice; debit 1 → balance 9; `reverse` → balance 10, and a second reverse returns the same transaction; debit above the balance → **HTTP 422** `{error: {code: "insufficient_balance"}}`; `entries` lists side `credit` / `debit` with `transaction_id`. Entries carry no reference, so the usage page labels refunds from our own `unlocks` table, or from the transaction's `reversal_of`.
  - **Test products created:** p1 €5, p10 €40, p50 €150 (one-time, EUR, tax inclusive). The ids are in Oliver's `.env.local` (`CREEM_PRODUCT_P1/P10/P50`); ask Oliver if you need them.
  - **Webhooks on localhost:** the CREEM CLI's `creem listen --forward-to http://localhost:3000/api/webhooks/creem` forwards real signed events with no tunnel (docs: https://docs.creem.io/code/cli.md).
- **Agentic Marketplace** (https://docs.creem.io/features/agentic-marketplace.md): AI agents find and buy products; **invitation only** (ask CREEM staff or support@creem.io). A one-time credit-pack product with the **customer credits add-on** delivers credits to the buyer's CREEM credit account, and our API debits them. Agents buying on their own can only buy one-time products.
- Use test keys in CREEM's test mode (sandbox) for checkout and webhooks. Docs are at https://docs.creem.io, with an index at `/llms.txt`. Check these details against the docs before relying on them.
- **Webhook:** verify the signature, process each event only once (store event ids), and add credits when a checkout succeeds.
- **Server rule:** deduct the credit before returning paid fields. Paid fields never leave the server unpaid.

### Verda (optional challenge)

- Host the app on a Verda CPU instance. That gives the CREEM webhook a public URL, so no tunnel is needed.
- Run extraction and scoring on an open-weight model through Verda's Inference API, which uses the OpenAI-style `/chat/completions` endpoint. Check https://docs.verda.com for the base URL and the available models.

## 13. Past-winner data sources

- Business Finland publishes its funding decisions: grants made from 2010 to 2026, at project level, updated on the 15th of each month.
- CORDIS lists EU-funded projects and their participants.
- EIC beneficiary lists and funders' news releases can be pulled in with Keenable SELECT.

## 14. Dropped ideas (don't build)

- Subscription tiers (Free and Pro per month, per-client watchlists): replaced by per-check credits.
- A written company profile: replaced by pasting the website.
- The New, Interested and Applied pipeline, and AI application drafting: cut, because drafting is standard (Granter does it).
- boat VMs: not used.
- Leading with "every claim has a source" or the Nordic focus: these stay as basics, not the pitch.

---

# Part 2: build tasks

Task-by-task detail for coding agents: shared types, endpoints, tests and the owner of each task. Part 1 above wins if the two disagree.

**Goal:** Paste a startup's website, get a free list of matching grant calls, and pay one CREEM credit to unlock a sourced verdict card (rules, odds by stage, winners like you, effort, € per hour) for one call.

**Architecture:** One Next.js app. Task 0 lays down a shared contract (types, endpoints, mock data) so three people build in parallel: A swaps the mocks in `lib/data/` for real Keenable + Claude calls, B owns the credit wrapper around CREEM's Customer Credits API, CREEM checkout and webhook and Verda hosting, and C builds the screens against the mocks. CREEM holds the credit balance; SQLite holds calls, verdicts, unlocks, the CREEM account mapping and webhook events.

**Tech Stack:** Next.js (App Router) + TypeScript, better-sqlite3, Tailwind + shadcn/ui, vitest, `@modelcontextprotocol/sdk` (Keenable SELECT), `@anthropic-ai/sdk`, CREEM REST API (test mode), Verda CPU instance + Caddy.


## Changes from the merge (3 December, about 11:40)

`FINAL_PLAN.md` merged Alex's, Oliver's and Koko's ideas. What changed in these build tasks:

1. **Task 0 is done** on `origin/alex-branch` (commit `7e74108`, Next.js 16.5). Merge it into `main`; nobody redoes Task 0.
2. **Demo calls (ids from Alex's `combinedplan.md`):** `eic-challenge-smart-cities` (EIC Accelerator Challenge: Climate-Neutral and Smart Cities, replacing `eic-accelerator`) and `cetp` (CETPartnership Heating & cooling). `bf-sprint-grant` stays as a real third call (research round 13), plus `if26-sme`. Rename and add them in the mocks and `tests/contract.test.ts`. The recommendation never appears in the free list.
3. **Contract additions (additive only, so nothing breaks):** `Verdict.effectiveDeadline?` (added to `PAID_KEYS`), `ScanResponse.checked?` and `excluded?`, and `CreditsResponse` with CREEM ledger entries. The effort range and per-document working go in `effort.drivers` (no type change). `RecurringInfo` is now filled from published call pages, not only Time Machine.
4. **Track A:** new Task A1 seeds calls, odds, openings, documents and winners from `research/`; A3 adds the word-for-word quote check; A4 adds the effective deadline and effort with the working shown; A6 builds the recurring badge from published pages, with Time Machine as an extra.
5. **Track B:** `GET /api/credits` also returns CREEM `entries` for the usage page; B1 decides by 12:00 whether to fall back to a SQLite ledger.
6. **Track C:** adds the usage page (C4) and the EUnita side-by-side slide (C6).
7. **Owners and clock** start from 11:40 (table below). Packs and prices are unchanged.

## Owners and clock (Helsinki time)

| Time | A: data | B: payments + hosting | C: frontend + pitch |
|---|---|---|---|
| Owner (re-split 11:55) | Alex | Oliver | Koko |
| 11:25 | | Task 0 done on `alex-branch` | |
| 11:30 | Keenable workshop: Time Machine + SELECT questions | | |
| 11:40–12:00 | live scan + verdict built on `alex-branch`; merge it → `main` | B1 spike | Lovable sample site (Task C1) |
| 12:00–13:30 | add `bf-sprint-grant` + `if26-sme` (`research/known-calls-gaps.md`), fix `cetp`/`dut` notes, A4, A5 cache | B2, B3, B4 | C2, C3 |
| 13:30 | **Checkpoint: full flow works on one laptop with real data** | | |
| 13:30–16:00 | A4, A5, A6 | B5 (Verda), B6 | C4, C5 |
| 16:00 | **Feature freeze.** Fixes only | | C6 video |
| 17:45 | **Submit** (C) | | |

## Global Constraints

- Paid fields (`rules`, `odds`, `winners`, `lookalikes`, `effort`, `eurPerHour`, `recommendation`, `headline`) never leave the server unless a credit was debited for that (user, call, company URL) or was debited earlier for the same triple.
- Deduct before returning. If the verdict isn't verified (any rule without a source URL, or zero rules), refund and return no paid fields.
- One credit per verdict. Packs: `p1` = 1 credit €5, `p10` = 10 credits €40, `p50` = 50 credits €150.
- CREEM test mode only: base URL `https://test-api.creem.io`, header `x-api-key`. Webhook signature: header `creem-signature`, HMAC-SHA256 hex of the raw body with `CREEM_WEBHOOK_SECRET`, compared with `timingSafeEqual`.
- Every rule, odds figure and winner carries a source URL. With no source, the status is `unclear`. Never invent data.
- One hardcoded user: `DEMO_USER_ID = "demo"`. No login.
- Secrets only in `.env.local`. Keep `.env.example` complete with names and no values.
- `DEMO_OFFLINE=1` makes scan and verdict read `data/cache/` only (wifi fallback).
- Credit every library, API and model in `README.md`.

## Review Focus

1. **The same webhook arrives twice, or the webhook and the return page both fire for one checkout.** Expected: credits are added once. Pinned in B3 (`grant is idempotent on checkout id`) and B4 (`confirm after webhook adds nothing`).
2. **The user double-clicks "Unlock" or reloads an unlocked verdict.** Expected: one debit, and the same verdict comes back free. Pinned in B2 (`second unlock of same triple is free`).
3. **Keenable or Claude errors or times out mid-verdict.** Expected: credit refunded, 503, the UI offers a retry, and the balance is unchanged. Pinned in B2 (`buildVerdict throws → refund`).
4. **A 402 or refund response accidentally includes paid fields, or the free scan leaks them.** Expected: those bodies contain none of the paid keys. Pinned in B2 and A2 (`no paid keys`).
5. **A bad URL is pasted (no scheme, not http(s), unreachable).** Expected: 400 with a readable message, no crash. Pinned in A2 (`rejects invalid url`).
6. **CREEM fails the refund of an unverified or failed verdict.** Expected: retried; the user is told "refunded" only if CREEM confirmed it, otherwise that it is pending; the pending refund completes on the next unlock or usage-page load. Pinned in `tests/payments.test.ts` (`CREEM keeps failing the refund`).
7. **A pack is refunded or charged back at CREEM.** Expected: its unspent credits are taken back once per refund id (a partial refund takes the same share), never below zero, shown as "Pack refunded". Pinned in `tests/payments.test.ts` (`refund.created takes the pack's credits back once`); checked with a real test-mode refund on 3 December.
8. **Someone else on the shared demo wallet opens "Invoices and receipts".** Expected: 404; only the browser that paid (httpOnly cookie from the return page) reaches the buyer's CREEM portal. Pinned in `tests/payments.test.ts` (`only the browser that paid`).
9. **The venue network or CREEM's test API fails during the pitch.** Expected: `./deploy/local-demo.sh --offline` keeps scan → unlock → verdict working for the cached company with no network call, on an offline demo ledger the usage page labels as such; buying says it needs the network. Pinned in `tests/offline-ledger.test.ts` (`no network call`).

## Credits live in CREEM (corrected about 11:20)

CREEM has a REST Customer Credits API (exact calls in section 12). **CREEM's credit account is the source of truth for the balance.** `lib/credits/ledger.ts` is a thin wrapper over it. SQLite only maps our user to the CREEM customer and credit account, and records which verdicts were unlocked. Idempotency comes from CREEM's required `idempotency_key`; refunds use CREEM's `reverse`.

## File structure

```
app/
  page.tsx                          C  URL input + call list
  calls/[id]/page.tsx               C  verdict card (locked/unlocked)
  credits/page.tsx                  C  buy packs + usage table
  checkout/return/page.tsx          C  shown after CREEM redirect
  api/scan/route.ts                 A  POST {url} → ScanResponse
  api/calls/[id]/verdict/route.ts   B  POST {companyUrl} → paywall + buildVerdict
  api/checkout/route.ts             B  POST {pack} → {checkoutUrl}
  api/checkout/confirm/route.ts     B  GET ?checkout_id= → grant if completed → redirect
  api/webhooks/creem/route.ts       B  POST webhook
  api/credits/route.ts              B  GET → CreditsResponse {balance, entries}
components/verdict/                 C  VerdictCard, RulesList, OddsFunnel, Lookalikes, EffortBox, Paywall
lib/types.ts                        0  shared contract (below)
lib/db.ts                           0  SQLite open + schema
lib/data/index.ts                   0  scanCompany / buildVerdict: switches mock | live | offline
lib/data/mock.ts                    0  mock implementations
lib/data/live/scan.ts               A  real scan
lib/data/live/verdict.ts            A  real verdict
lib/data/score.ts                   0/A  isVerified (Task 0), eurPerHour + recommendationFor (A)
lib/keenable.ts                     A  search, fetchPages, select (MCP), timeMachine*
lib/llm.ts                          A  Claude JSON extraction helper
lib/credits/ledger.ts               B  balance, grant, debit, refund (wraps CREEM Customer Credits API)
lib/creem.ts                        B  createCheckout, getCheckout, verifySignature
data/seed/                          A  calls, odds, openings, documents, winners from research/
data/cache/                         A  offline JSON for the sample company
tests/                              all vitest
deploy/Caddyfile, deploy/README.md  B  Verda deploy
```

---

### Task 0: Shared contract, skeleton and mocks (one person, about 30 minutes, then everyone pulls)

**Files:**
- Create: the Next.js app, `lib/types.ts`, `lib/db.ts`, `lib/data/index.ts`, `lib/data/mock.ts`, `lib/data/score.ts` (only `isVerified(v: Verdict): boolean`: true when there is at least one rule and every rule has a non-empty `source.url`), stub API routes that return mocks, `.env.example`, `vitest.config.ts`
- Test: `tests/contract.test.ts`

**Interfaces:**
- Produces: everything below. Other tasks import these names exactly.

```ts
// lib/types.ts
export type RuleStatus = "pass" | "fail" | "unclear";
export interface Source { url: string; title?: string; quote?: string }
export interface CompanyProfile {
  url: string; name: string; country: string | null; stage: string | null;
  sector: string | null; teamSize: number | null; trl: number | null; summary: string;
}
export interface CallSummary {               // free
  id: string; title: string; funder: string; url: string;
  deadline: string | null; amountEur: number | null; fitReason: string;
  recurring: RecurringInfo | null;          // filled only if Time Machine works
}
export interface RecurringInfo { pastOpenings: string[]; nextExpected: string | null; source: Source }  // from published call pages; Time Machine adds proof if enabled
export interface ScanResponse { company: CompanyProfile; calls: CallSummary[]; checked?: number; excluded?: number }  // "N calls checked, M excluded by rules": real scan numbers only

export interface Rule { text: string; status: RuleStatus; why: string; source: Source }  // source.quote = funder's words
export interface OddsStage { label: "Applied" | "Interviewed" | "Funded" | string; count: number }
export interface Odds { round: string; stages: OddsStage[]; successRate: number; source: Source }
export interface Winner {
  company: string; country: string | null; year: number; amountEur: number | null; source: Source;
  whySimilar?: string;
}
export interface Lookalikes { summary: string; closest: Winner[] }   // "3 of 35 were Nordic seed-stage cleantech"
export interface Effort { hours: number; drivers: string[] }  // hours = midpoint; drivers carry the published range and one line per document
export interface EffectiveDeadline { date: string; why: string; source: Source }  // always shown as "(derived)"
export type Recommendation = "apply" | "apply_with_fixes" | "dont_apply";
export interface Verdict {                    // paid
  callId: string; companyUrl: string; recommendation: Recommendation; headline: string;
  rules: Rule[]; odds: Odds | null; winners: Winner[]; lookalikes: Lookalikes | null;
  effort: Effort; eurPerHour: number | null; effectiveDeadline?: EffectiveDeadline | null; createdAt: string;
}
export const PAID_KEYS = ["recommendation","headline","rules","odds","winners","lookalikes","effort","eurPerHour","effectiveDeadline"] as const;

// API responses
export type VerdictResponse =
  | { status: "unlocked"; verdict: Verdict; balance: number }
  | { status: "insufficient_credits"; balance: number }            // HTTP 402
  | { status: "refunded"; reason: string; balance: number }        // HTTP 200
  | { status: "error"; reason: string; balance: number };          // HTTP 503
export type Pack = "p1" | "p10" | "p50";
export const PACKS: Record<Pack, { credits: number; priceEur: number }> =
  { p1: { credits: 1, priceEur: 5 }, p10: { credits: 10, priceEur: 40 }, p50: { credits: 50, priceEur: 150 } };
export const DEMO_USER_ID = "demo";
export interface CreditEntry { id: string; type: "credit" | "debit" | "reverse" | string; amount: number; reference: string; createdAt: string }
export interface CreditsResponse { balance: number; entries: CreditEntry[] }   // GET /api/credits, from CREEM balance + entries
```

```ts
// lib/data/index.ts
export function scanCompany(url: string): Promise<ScanResponse>;
export function buildVerdict(callId: string, companyUrl: string): Promise<Verdict>;
// DATA_MODE env: "mock" (default) | "live" | "offline" (also when DEMO_OFFLINE=1)
```

SQLite schema in `lib/db.ts` (`DB_PATH` env, default `data/app.db`):
```sql
CREATE TABLE IF NOT EXISTS calls(id TEXT PRIMARY KEY, title TEXT, funder TEXT, url TEXT UNIQUE, deadline TEXT, amount_eur INTEGER, summary TEXT);
CREATE TABLE IF NOT EXISTS verdicts(id INTEGER PRIMARY KEY, call_id TEXT, company_url TEXT, json TEXT, created_at TEXT, UNIQUE(call_id, company_url));
CREATE TABLE IF NOT EXISTS winners(id INTEGER PRIMARY KEY, call_id TEXT, company TEXT, country TEXT, year INTEGER, amount_eur INTEGER, source_url TEXT);
CREATE TABLE IF NOT EXISTS creem_accounts(user_id TEXT PRIMARY KEY, creem_customer_id TEXT, creem_account_id TEXT);
CREATE TABLE IF NOT EXISTS unlocks(user_id TEXT, call_id TEXT, company_url TEXT, debit_txn_id TEXT, created_at TEXT, PRIMARY KEY(user_id, call_id, company_url));
CREATE TABLE IF NOT EXISTS webhook_events(id TEXT PRIMARY KEY, processed_at TEXT);
```

`.env.example`: `DATA_MODE`, `DEMO_OFFLINE`, `DB_PATH`, `APP_URL`, `KEENABLE_API_KEY`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` (default `claude-sonnet-5-5`), `CREEM_API_KEY`, `CREEM_API_BASE` (`https://test-api.creem.io`), `CREEM_WEBHOOK_SECRET`, `CREEM_PRODUCT_P1`, `CREEM_PRODUCT_P10`, `CREEM_PRODUCT_P50`, `SAMPLE_COMPANY_URL`.

Mock data (`lib/data/mock.ts`): one sample company and two calls, **EIC Accelerator Challenge: Climate-Neutral and Smart Cities** (`id: "eic-challenge-smart-cities"`, odds stages Applied 453 → Interviewed 88 → Funded 35, round "May–July 2026 cut-off (whole Accelerator, not the Challenge alone)", amountEur 2_500_000, recommendation `apply_with_fixes`, one rule `unclear` on the Mission-city letter of intent) and **CETPartnership Heating & cooling** (`id: "cetp"`, stages 378 → 121 → 109 → 50, recommendation `dont_apply` because the consortium rule fails, `recurring` filled with the 2022–2026 openings). *Merge note: Alex's Task 0 used `eic-accelerator` and `bf-sprint-grant`; A renames them in A1.* Mark every mock value that isn't verified with `source.url: "https://example.invalid/mock"` so it can't be mistaken for real data.

- [ ] **Step 1:** `npx create-next-app@latest . --ts --tailwind --app --eslint --no-src-dir --import-alias "@/*"` (keep existing files), then `npm i better-sqlite3 @anthropic-ai/sdk @modelcontextprotocol/sdk zod` and `npm i -D vitest @types/better-sqlite3`; `npx shadcn@latest init -d`. Add `"test": "vitest run"` to `package.json`.
- [ ] **Step 2: Write the failing test** `tests/contract.test.ts`:
```ts
test("mock scan returns calls without paid keys", async () => {
  const r = await scanCompany("https://sample.example");
  expect(r.calls.length).toBeGreaterThanOrEqual(2);
  for (const k of PAID_KEYS) expect(JSON.stringify(r)).not.toContain(`"${k}"`);
});
test("mock verdict for eic-accelerator has stage odds", async () => {
  const v = await buildVerdict("eic-accelerator", "https://sample.example");
  expect(v.odds?.stages.map(s => s.count)).toEqual([453, 88, 35]);
  expect(isVerified(v)).toBe(true);
  expect(isVerified({ ...v, rules: [] })).toBe(false);
  expect(isVerified({ ...v, rules: [{ ...v.rules[0], source: { url: "" } }] })).toBe(false);
});
```
- [ ] **Step 3:** Run `npm test`. Expected: FAIL (module not found).
- [ ] **Step 4:** Write `lib/types.ts`, `lib/db.ts`, `lib/data/index.ts` and `lib/data/mock.ts`, plus stub routes that return mock data in the response shapes above (the verdict stub returns `{status:"unlocked", verdict, balance: 99}`).
- [ ] **Step 5:** Run `npm test`. Expected: PASS. `npm run dev` and `curl -XPOST localhost:3000/api/scan -d '{"url":"https://sample.example"}'` return two calls.
- [ ] **Step 6:** Commit and push: `git add -A && git commit -m "feat: shared contract, skeleton and mocks" && git push`. Tell the team to pull.

---

## Track A: data (Keenable + Claude)

### Task A1: Seed data from today's research (about 30 minutes)

Most demo data was already found and checked (see `research/` and `FINAL_PLAN.md` section 3). Turn it into seed files instead of searching again.

- [ ] `data/seed/calls.json`: five real calls (`FINAL_PLAN.md` section 7, must-have 2): EIC Smart Cities, CETP Heating & cooling, Business Finland Sprint Grant (`bf-sprint-grant`, keep Alex's id), EU Innovation Fund SME call IF26 (`if26-sme`), and DUT 2026 (closed), each with funder, rules-page URL, deadline (or `null`), amount, and `openings` (CETP 2022–2026 from `research/cetp-district-heating-winners.md`).
- [ ] `data/seed/odds.json`: EIC 453 → 88 → 35 and CETP 378 → 121 → 109 → 50, each with its source URL.
- [ ] `data/seed/winners.json`: the 35 EIC winners (from the PDF text in `research/eic-accelerator-winners-2026-nov.md`; mark the four `consumers-protection.org` websites as unverified), the CETP district-heating projects, and the Nordic national winners. Every row keeps `source_url`.
- [ ] `data/seed/documents.json`: the documents each call needs (EIC short and full proposal, interview; CETP pre-proposal and full proposal) with their sources, for the effort estimate.
- [ ] Rename the EIC mock to `eic-challenge-smart-cities`, add `cetp`, and keep `bf-sprint-grant` (now a real call) in `lib/data/mock.ts`. Update `tests/contract.test.ts`, which calls `buildVerdict("eic-accelerator", …)`. If Alex has already pushed `lib/data/live/known-calls.ts`, put the seed there instead of new files.
- [ ] At the **11:30 Keenable workshop**, ask them to enable Time Machine for our org (the 403 `request_id` helps) and confirm SELECT is called over MCP at `https://select.keenable.ai/mcp` with `X-API-Key`.
- [ ] Commit: `feat(data): seed calls, odds, winners from research`.

### Task A2: Keenable client + live scan

**Files:** Create `lib/keenable.ts`, `lib/llm.ts`, `lib/data/live/scan.ts`, `app/api/scan/route.ts` (replace stub). Test: `tests/scan.test.ts`

**Interfaces:**
- Consumes: `CompanyProfile`, `CallSummary`, `ScanResponse`, `PAID_KEYS` from Task 0.
- Produces:
```ts
// lib/keenable.ts
search(query: string, opts?: { maxResults?: number }): Promise<{ url: string; title: string; snippet: string }[]>
fetchPages(urls: string[]): Promise<{ url: string; content: string }[]>      // POST /v1/fetch
select(sql: string): Promise<Record<string, unknown>[]>                       // MCP tool "select"
timeMachineVersions(url: string): Promise<{ acquiredAt: string }[]>           // throws FeatureNotEnabled on 403
timeMachineFetch(urls: string[], asOf: string): Promise<{ url: string; content: string | null }[]>
// lib/llm.ts
extractJson<T>(prompt: string, schema: z.ZodType<T>): Promise<T>             // Claude, JSON only, validated
```

- [ ] **Step 1: Write the failing tests** in `tests/scan.test.ts`:
  - `rejects invalid url`: POST `/api/scan` with `{url:"not a url"}` and with `{url:"ftp://x.y"}` → 400, body `{error}`.
  - `no paid keys`: with `DATA_MODE=mock`, response JSON contains none of `PAID_KEYS`.
- [ ] **Step 2:** Run `npm test tests/scan.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Base URL `https://api.keenable.ai`, header `X-API-Key`. Scan = `fetchPages([url])` → `extractJson` into `CompanyProfile` → `search` funder sites for matching calls (EU + Finland queries built from the profile) → `extractJson` into `CallSummary[]` with a one-line `fitReason`. Upsert each call into the `calls` table (id = a slug of funder + title); `buildVerdictLive` looks the call up there by id. Check request bodies against https://docs.keenable.ai/llms.txt.
- [ ] **Step 4:** Run tests (PASS). With `DATA_MODE=live`, `curl` the sample company URL and check that EIC Accelerator appears.
- [ ] **Step 5:** Commit: `feat(data): keenable client and live scan`.

### Task A3: Live verdict: rules, odds, winners

**Files:** Create `lib/data/live/verdict.ts`, `lib/data/score.ts`. Test: `tests/score.test.ts`

**Interfaces:**
- Consumes: `isVerified` from Task 0; the `calls` table filled by A2.
- Produces: `buildVerdictLive(callId: string, companyUrl: string): Promise<Verdict>`; in `score.ts`: `eurPerHour(amountEur: number | null, successRate: number | null, hours: number): number | null`.

- [ ] **Step 1: Write the failing tests** in `tests/score.test.ts`:
```ts
expect(eurPerHour(2_500_000, 35/453, 120)).toBe(1610);   // rounded to whole euros
expect(eurPerHour(null, 0.1, 100)).toBeNull();
expect(eurPerHour(100_000, null, 100)).toBeNull();
```
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement `score.ts`. Then `buildVerdictLive`: `fetchPages([rulesUrl])` + `extractJson` for the rules (SELECT is optional here), each rule with `source.quote` = the funder's exact words and a pass/fail/unclear status for this company. **Quote check** (Alex mentions `lib/data/verify.ts`; reuse it if pushed): `quoteInPage(quote, pageText)` compares after collapsing whitespace and lower-casing; a rule whose quote isn't on the page is dropped. Odds and winners come from `data/seed/` (A1); SELECT over the EIC PDF and CETP project pages replaces the seed if it works (should-have). Save each verdict in the `verdicts` table and winners in `winners`.
- [ ] Add to `tests/score.test.ts`: `quoteInPage` ignores whitespace and case differences, and rejects a quote that isn't in the page.
- [ ] **Step 4:** Run tests (PASS). Run live for `eic-challenge-smart-cities` with the sample company and check every rule has a real URL.
- [ ] **Step 5:** Commit: `feat(data): live verdict with rules, odds, winners`.

### Task A4: Winners like you + effort + recommendation

**Files:** Modify `lib/data/live/verdict.ts`. Test: extend `tests/score.test.ts`

- [ ] **Step 1: Failing test:** `recommendationFor(rules)` returns `dont_apply` if any rule is `fail`, `apply_with_fixes` if any is `unclear`, otherwise `apply`.
- [ ] **Step 2:** Implement `recommendationFor(rules: Rule[]): Recommendation` in `score.ts`. Run (PASS).
- [ ] **Step 3:** Lookalikes: one `extractJson` call comparing `CompanyProfile` with the winners list → `Lookalikes` with `summary` ("N of M were …", plus the pattern as advice, e.g. "all joined a research-institute-led consortium after a small national grant") and up to 3 `closest`, each keeping its `source`. Effort: from `data/seed/documents.json` with an hours rate per document type and a consortium multiplier → `Effort.hours` (midpoint) and one `drivers` line per document plus the range; the rates are our assumption and the card says so. For EIC, show the published estimates (120–500 h, unverified blog sources) as the range. Effective deadline (EIC): from the monthly short-proposal batches and the 4–6-week reply → `effectiveDeadline: { date: "2027-03-17", why, source }` (stated 20 Jan 2027 is out of reach as of 3 December). Headline is one sentence built from the recommendation and the weakest rule.
- [ ] **Step 4:** Live run on both demo calls. Commit: `feat(data): winners like you, effort, recommendation`.

### Task A5: Offline cache

- [ ] Run live scan + both verdicts for `SAMPLE_COMPANY_URL` and write them to `data/cache/scan.json`, `data/cache/verdict-eic-challenge-smart-cities.json` and `data/cache/verdict-cetp.json` (script: `npm run cache:demo`, `scripts/cache-demo.ts`).
- [ ] Check that `DEMO_OFFLINE=1 npm run dev` with wifi off still runs the whole flow. Commit: `feat(data): offline demo cache`.

### Task A6: calls that aren't open yet

- [ ] Fill `RecurringInfo` from the seeded `openings` (CETP has published call pages for 2022–2026), with `nextExpected` marked as derived. Show it on the call list ("Opened every year since 2022, next ~June 2027").
- [ ] Only if Time Machine is enabled by 13:00: `timeMachineVersions(call.url)` → `timeMachineFetch` for 1–2 past captures as extra proof. On `FeatureNotEnabled`, keep the seeded version.
- [ ] Commit: `feat(data): recurring calls via time machine`.

---

## Track B: payments + hosting (CREEM + Verda)

### Task B1: CREEM spike (15 minutes max)

- [ ] In the CREEM test dashboard, create products `p1` (€5), `p10` (€40) and `p50` (€150) as one-time payments, and put their ids in `.env.local`. Create the webhook endpoint later (B5) and keep the test webhook secret.
- [ ] With the test key, create a credit account for a test customer, `credit` 1, `debit` 1, `reverse` the debit, and read `balance` and `entries` with curl, to confirm the calls in section 12. **If this doesn't work by 12:00**, implement the same `ledger.ts` functions over a SQLite `ledger` table instead and tell the team; checkout and webhook stay on CREEM. Check whether a product can carry the **customer credits add-on** (then CREEM grants credits on purchase by itself). Ask CREEM staff to switch on the **Agentic Marketplace** for the test store.

### Task B2: CREEM credits wrapper + paywalled verdict route

**Files:** Create `lib/credits/ledger.ts`, `app/api/calls/[id]/verdict/route.ts` (replace stub), `app/api/credits/route.ts`. Test: `tests/ledger.test.ts`, `tests/verdict-route.test.ts`

**Interfaces:**
- Consumes: `buildVerdict` from `lib/data/index.ts`, `isVerified` from `lib/data/score.ts`, `VerdictResponse`, `PAID_KEYS`.
- Produces:
```ts
// all async; CREEM base CREEM_API_BASE, header x-api-key; amounts are strings ("1")
ensureAccount(userId: string, creemCustomerId: string): Promise<string>        // creates the CREEM credit account once, stores it in creem_accounts
balance(userId: string): Promise<number>                                        // 0 when the user has no CREEM account yet
grant(userId: string, credits: number, idemKey: string, reference: string): Promise<void>   // POST …/credit
debit(userId: string, idemKey: string, reference: string): Promise<{ txnId: string }>        // POST …/debit; insufficient_balance → throws InsufficientCredits
refund(userId: string, txnId: string): Promise<void>                            // POST …/reverse {transaction_id}; idempotent in CREEM
```
The verdict route body is `{ companyUrl: string }`. Debit key: `unlock:${userId}:${callId}:${companyUrl}`.

- [ ] **Step 1: Write the failing tests:**
  - ledger (mock `fetch`): `grant sends idempotency_key and amount as string`; `debit maps insufficient_balance to InsufficientCredits`; `refund calls reverse with the debit's transaction id`; `balance is 0 without an account`.
  - route (mock `buildVerdict`): `balance 0 → 402 insufficient_credits, no paid keys`; `balance 1 + verified → 200 unlocked, balance 0`; `second unlock of same triple is free` (balance stays 0, same verdict returned from the `verdicts` table); `unverified verdict → 200 refunded, balance 1, no paid keys`; `buildVerdict throws → 503 error, balance 1`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Order inside the route: already in `unlocks` → return the stored verdict; else `debit` (idemKey = the debit key above, so a double click is one debit in CREEM) → `buildVerdict` (timeout 60 s) → if `!isVerified` → `refund(txnId)` and return `refunded`; else insert into `unlocks` with `debit_txn_id` and return `unlocked`. Any throw after the debit → `refund(txnId)` and return 503.
- [ ] **Step 4:** Run (PASS). Commit: `feat(payments): creem credits and paywalled verdict`.

### Task B3: Checkout + webhook

**Files:** Create `lib/creem.ts`, `app/api/checkout/route.ts`, `app/api/webhooks/creem/route.ts`. Test: `tests/webhook.test.ts`

**Interfaces:**
```ts
createCheckout(pack: Pack, userId: string): Promise<{ checkoutUrl: string; checkoutId: string }>
  // POST {CREEM_API_BASE}/v1/checkouts {product_id, request_id: `${userId}:${pack}:${Date.now()}`,
  //   success_url: `${APP_URL}/api/checkout/confirm`, metadata: { userId, pack }} → response.checkout_url
getCheckout(checkoutId: string): Promise<{ status: string; metadata: { userId: string; pack: Pack } }>
  // GET {CREEM_API_BASE}/v1/checkouts?checkout_id=...
verifySignature(rawBody: string, signature: string | null, secret: string): boolean
grantForCheckout(checkoutId: string, userId: string, pack: Pack): { applied: boolean }
  // ensureAccount(userId, event.object.order.customer) then grant(userId, PACKS[pack].credits, `grant:${checkoutId}`, checkoutId)
  // (skip the grant if B1 found that the product's customer-credits add-on already grants them)
```

- [ ] **Step 1: Write the failing tests:** `bad signature → 401, balance unchanged`; `checkout.completed with metadata {userId:"demo", pack:"p10"} → 200, balance +10`; `same event id twice → balance +10 once` (`webhook_events`); `grant is idempotent on checkout id` (a new event id for the same checkout adds nothing); `other event types → 200, no change`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Read the raw body with `await req.text()` before parsing. Checkout id is `event.object.id`, metadata is `event.object.metadata`.
- [ ] **Step 4:** Run (PASS). Commit: `feat(payments): creem checkout and webhook`.

### Task B4: Return-page fallback (works without the webhook)

**Files:** Create `app/api/checkout/confirm/route.ts`. Test: extend `tests/webhook.test.ts`

- [ ] **Step 1: Failing tests** (mock `getCheckout`): `completed checkout → grant, redirect to /checkout/return?ok=1`; `pending → no grant, redirect ?ok=0`; `confirm after webhook adds nothing`.
- [ ] **Step 2:** Implement: read `checkout_id` from the query string (check in the CREEM test flow that this is the parameter name CREEM appends to `success_url`), `getCheckout`, and if `status === "completed"` call `grantForCheckout`. Run (PASS).
- [ ] **Step 3:** Test with a real CREEM test card on localhost: buy `p1`, return, balance shows 1. Commit: `feat(payments): confirm checkout on return`.

### Task B5: Host on Verda (target 14:00)

**Files:** Create `deploy/Caddyfile`, `deploy/README.md`

- [x] Create a Verda CPU instance (Ubuntu). Install Node 22, git and Caddy. Clone the repo, `npm ci && npm run build`, and run `npm start` with pm2 on port 3000.
- [x] HTTPS for the webhook: `deploy/Caddyfile` = `<public-ip-with-dashes>.sslip.io { reverse_proxy localhost:3000 }`, which gets an automatic certificate. Set `APP_URL` to that https URL.
- [x] In the CREEM test dashboard, set the webhook URL to `https://…/api/webhooks/creem`. Buy `p1` with a test card on the hosted app, and check the balance goes up via the webhook (`webhook_events` has the row).
- [x] Write `deploy/README.md`: steps, and why Verda (public URL for the CREEM webhook, EU-hosted). This becomes the Verda challenge summary. Commit: `chore(deploy): verda hosting`.
- **Done 13:28, updated 13:45:** https://95-216-229-241.sslip.io (Verda CPU, AMD Rome 4 vCPU / 16 GB, Caddy + pm2). Hosted runs `DEMO_OFFLINE=1` (Kaukovahti cache) with `KEENABLE_API_KEY` set, so "Watch this call" works; flip to `DATA_MODE=live` by removing `DEMO_OFFLINE` from the server env. Deploy with `./deploy/push.sh`.

### Task B6 (stretch, after 14:30): agent access

- [ ] Only if everything above works: `POST /api/v1/verdict` with header `x-api-key: <demo agent key>`, which debits the same CREEM credit account. If CREEM switched on the Agentic Marketplace, list the credit pack there (category `credits`) so agents can buy credits themselves. Otherwise keep it as a pitch line.
- **Done differently (Alex, Track A):** agents use the MCP server at `/api/mcp` (`find_calls`, `get_verdict`, `buy_credits`, `get_balance`), which debits the same CREEM credit account through `lib/credits/unlock.ts`. The Agentic Marketplace is invitation-only. **Built anyway (Oliver, 3 Dec 15:30):** the `marketplace.grant.requested` handler (`lib/agents.ts`): an agent that buys the pack gets its own key and wallet on the MCP server; refunds revoke it. It passes CREEM's review test (`scripts/marketplace-review.ts`). It goes live when CREEM switches the Marketplace on for our store: steps and the listing card in `deploy/marketplace.md`.

---

## Track C: frontend + pitch

### Task C1: Sample company site (GitHub Pages instead of Lovable)

- [x] Name **Kaukovahti**: no hit in the PRH company register (YTJ open data) or a web search. Static page published at https://kokorosf.github.io/kaukovahti/ (public repo `kokorosf/kaukovahti`), backup copy in `public/sample-company/index.html`. `SAMPLE_COMPANY_URL` set in `.env.example`; copy it to `.env.local`. The page says it's fictional at the top and in the footer. It states Espoo, founded 2025, 8 people, seed, TRL 6, two pilots with Finnish municipal energy utilities, and no consortium partners.

### Task C2: Scan screen

**Files:** `app/page.tsx`. Consumes `POST /api/scan` → `ScanResponse`.

- [ ] URL input with a "Check grants" button and a loading state (scans can take 10–30 s, so show progress text such as "Reading website… Searching funders…"). Show the company profile (name, country, stage, sector) and a list of `CallSummary` (title, funder, deadline, amount, `fitReason`, plus a "recurring" badge if present). Each item links to `/calls/[id]?company=<url>`. A 400 shows the error message inline.
- [ ] Check in the browser against mocks. Commit: `feat(ui): scan screen`.

### Task C3: Verdict card, locked and unlocked

**Files:** `app/calls/[id]/page.tsx`, `components/verdict/*`. Consumes `POST /api/calls/[id]/verdict` → `VerdictResponse` and `GET /api/credits`.

- [ ] Locked: call title, funder, deadline, a list of what's inside (rules, odds, winners like you, effort), the balance, and an "Unlock for 1 credit" button. 402 → "Buy credits" link to `/credits`. `refunded` → "We couldn't verify this verdict, your credit was refunded". `error` → retry button.
- [ ] Unlocked, top to bottom: recommendation badge + headline + € per hour; `RulesList` (✓ / ✗ / ? with the quote and source link); `OddsFunnel` (Applied → Interviewed → Funded with numbers and rate); `Lookalikes` (summary + closest winners with links); `EffortBox` (hours + drivers). Every source opens in a new tab.
- [ ] Disable the unlock button while the request is in flight (Review Focus 2). Commit: `feat(ui): verdict card`.

### Task C4: Credits page + return page

- [ ] `/credits`: three packs from `PACKS` (show "€4 per check" on `p10` and "€3 per check" on `p50`), the line "Can't verify it? Your credit comes back.", and the **usage table** below: balance and every CREEM entry (credit, debit, reverse) from `GET /api/credits` → `CreditsResponse`. Clicking one → `POST /api/checkout` → `window.location = checkoutUrl`. `/checkout/return?ok=1|0`: success or "payment still processing" with a refresh button, plus a link back to the last call.
- [ ] Commit: `feat(ui): credits and return pages`.

### Task C5: Integration pass (13:30, with A and B)

- [ ] With `DATA_MODE=live`, run the whole demo: paste the sample URL → calls → EIC Accelerator → unlock (402) → buy `p10` with a test card → return → unlock → card. Fix what breaks. Then repeat with `DEMO_OFFLINE=1`.

### Task C6: Submission (from 16:00)

- [ ] 2-minute video (screen recording of the demo flow, voice-over with the pitch line "Eligibility tells you if you can apply. Past winners tell you if you should."). Upload to YouTube.
- [ ] `README.md`: what it does, how to run it (`npm i`, `.env.local`, `npm run dev`, `DEMO_OFFLINE=1`), the sponsor tools used, and credits for libraries, APIs and models.
- [ ] Submit by **17:45**: video link, short description, repo link. Post the Verda summary (`deploy/README.md`) in Verda's Discord channel.
- [ ] Pitch (1:30): follow the demo script in `PITCH.md` (it replaced `FINAL_PLAN.md` section 6). Add the EUnita side-by-side slide (screenshot `research/eunita-check/11-matcher-report-part1.jpg` against our EIC card). Prepare for Q&A: data sources, what happens when no source is found, agent access.
