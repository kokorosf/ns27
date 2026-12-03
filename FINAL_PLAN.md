# FINAL PLAN: grant verdict

Merged from `alexidea.md`, `oliverplan.md` (through research round 8), `kokoideas.md` and `research/`. Written 3 December 2026, about 11:40 EET. Build from this file. Task-level detail (types, endpoints, tests) is in `docs/superpowers/plans/2026-12-03-grant-verdict.md`, updated to match.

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

Two real calls for the fictional sample company. Rule quotes marked `"…"` are filled from the live fetch; the numbers shown here are the real ones.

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
| **Keenable** (required) | `POST /v1/fetch`: read the company site and the funder's rules page live, then verify every quote word for word against it. `POST /v1/search`: find calls and result pages on funders' sites. **SELECT** (MCP only, `https://select.keenable.ai/mcp`, tool `select`): winners table from the EIC PDF and CETP project pages, every row with its source. **Time Machine**: only if enabled. | Base `https://api.keenable.ai`, header `X-API-Key` (from `PROJECT_CONTEXT.md`; A rechecks against `https://docs.keenable.ai/llms.txt`). Time Machine returns 403 "Feature not enabled" for our key **[checked]**: ask at the 11:30 workshop. Alex's SELECT test: 10 of 11 winners in 26 s for $0.10 **[checked]**. `/v1/search`'s `query_time` is **not** Time Machine. |
| **CREEM** (required) | Hosted checkout for credit packs; webhook `checkout.completed`; **Customer Credits API holds the balance**: `credit` on purchase, `debit` per verdict, `reverse` on refund, `entries` for the usage page. Agent access spends the same credit account. | Test mode only: `https://test-api.creem.io`. Calls and fields in `PROJECT_CONTEXT.md` **[checked in docs]**, not yet run against the API (B1 spike). Agentic Marketplace is invitation only **[checked in docs]**: ask CREEM staff. |
| **Claude** (Anthropic) | Company profile from the fetched site; rule extraction and pass/fail/unclear; winners-like-you comparison and the advice line; effort drivers. JSON out, validated with zod. | Model `claude-sonnet-5-5` (`ANTHROPIC_MODEL`). Claude never supplies a fact: it only reads what Keenable fetched. |
| **Verda** (optional challenge) | Host the app on a CPU instance with Caddy + sslip.io, giving CREEM's webhook a public HTTPS URL. `deploy/README.md` doubles as the Verda challenge write-up. | Inference API (open-weight model) only if time allows. Check `https://docs.verda.com` for the base URL. |
| **Lovable** | Only the fictional sample company's one-page site. | Footer: "Sample company made for a hackathon demo." |
| **boat** | Not used. | Also Framer, AWS/Kiro: not used. |

## 6. Demo script (90 seconds, pitch included)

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

Recommended owners (decision 2): **A = Oliver** (ran all the Keenable research), **B = Alex** (built Task 0, knows the stack), **C = Koko** (did the competitor check, owns the side-by-side slide and the pitch).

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
2. **Owners:** A Oliver, B Alex, C Koko. *Recommend yes* (see section 8).
3. **Price: €5 per check**, packs €5 / €40 / €150. *Already decided* (Alex agreed in `combinedplan.md`); Oliver and Koko only need to nod.
4. **Demo calls: EIC Smart Cities (unlocked first) + CETP Heating & cooling (the national-coverage moment)**, ids `eic-challenge-smart-cities` and `cetp`, replacing the Business Finland creative-industries and Sprint calls. *Recommend yes* (same as `combinedplan.md`): creative industries doesn't fit a cleantech company, so keep its numbers (78 → 71 applications) as pitch proof only.
5. **Fictional sample company** (district-heating AI, Espoo), so the register and financials feature is cut. *Recommend fictional:* the consent rule and the demo's safety outweigh "a judge can name the company".
6. **Keep the free call list** as the entry point, but don't pitch it as the edge. *Recommend yes:* it's one URL to a result (Koko's idea 9) and sets up the paywall.
7. **Contract changes (additive):** `Verdict.effectiveDeadline?: {date, why, source} | null` (added to `PAID_KEYS`), `ScanResponse.checked?` and `excluded?`, `CreditsResponse {balance, entries}` for the usage page; effort range and working go in `effort.drivers`. *Recommend yes:* Alex's shapes plus the usage-page response.
8. **One plan file for agents:** keep `FINAL_PLAN.md` and point `combinedplan.md` at it when `alex-branch` is merged. *Recommend yes:* two plans will drift.
9. **Seed + live hybrid:** live Keenable fetch for the company and rules pages, seeded odds and winners from today's research, SELECT live as should-have. *Recommend yes:* it keeps the 13:30 checkpoint realistic while every fact still comes from Keenable with a source.
10. **Lead the business case with neutrality** (research round 9): keep the pitch line, and add "we sell only the check, never the writing" as the reason consultants pick us. *Recommend yes.*
