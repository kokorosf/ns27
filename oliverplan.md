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

## The edge (revised at about 11:10 after finding GrantMatcher)

> **Correction for the team:** our earlier claim "no European grant tool shows past winners next to an open call" is **false**. **GrantMatcher** (https://grantmatcher.eu, checked today) shows success odds from past rounds "adjusted for how closely you resemble past winners", "Similar funded projects per match", and "A source behind every number", with a €149/month plan for grant consultants. For **EU programmes** (Horizon Europe, EIC, LIFE, Innovation Fund…) it already does most of our card. Details below.

What GrantMatcher says it **can't** do, in its own words (data-sources page):

- "Not covered: **National and regional schemes in other countries**": everything outside Spain, Portugal, France and Germany. So no Business Finland, Vinnova, Innovation Norway, Danish Innovation Fund, Estonian EIS…
- National calls: "No estimate", because applicant numbers are "**Not published by national sources**". *That's wrong for Finland:* Business Finland puts application counts in press releases (Alex found "78 applications asking ~€23M" in 2025 and "71 asking ~€14M" in 2026 for the creative-industries call), and publishes company-level funding decisions from 2010 to 2026.
- Works from structured databases (CORDIS, Funding & Tenders Portal) only, so anything published only as a press release, a PDF or a funder's own page is out of reach.

**So our edge, ranked:**

1. **Nordic and national calls nobody else covers, read live from the web.** Keenable reads funders' pages, press releases and PDFs, so we get rules, odds and winners where no database exists. This is also the strongest Keenable story for the judges. (Alex's edge #1, now backed by GrantMatcher's own coverage page.)
2. **Pay per check, and payable by AI agents.** GrantMatcher (€49–149/month), Granter (€100/month), grant.fund (€99–149/month) and Criteri (€24–29/month) are subscriptions. EUnita lists packs but can't sell them yet. Nobody sells a check an agent can buy through an API or MCP with CREEM credits.
3. **Effort in hours and € per hour of writing.** No competitor we checked shows either.
4. **Rules quoted word for word and checked against the page** (Alex's rule). GrantMatcher shows matching "passages"; EUnita paraphrases; Granter shows no sources.
5. **Winners like you:** still a strong demo moment, but **not unique** for EU calls (GrantMatcher's fit adjustment). Unique only for national calls, using Business Finland's company-level decisions.

What is **not** an edge: matching calls from a website (Granter's free QuickMatch), past winners and odds for EU programmes (GrantMatcher), deadline alerts and AI drafting (everywhere), and per-report pricing on its own (EUnita).

## Competitor research (checked 3 December 2026)

### GrantMatcher: https://grantmatcher.eu (closest competitor, found with Keenable)

- **What it does:** upload a business plan or fill a form → profile (country, SME size, NACE sector, estimated TRL, budget) → filter on hard eligibility → rank by topic fit and **past winners' project summaries from CORDIS** → success range.
- **Odds model** (how-it-works page): base rate = funded ÷ submitted in past rounds; expected competition from budget and past applicant counts; a bounded "fit adjustment" (e.g. 0.6–1.6) for how closely you resemble past winners. Shown as a range; "No estimate where the data isn't published". EIC Accelerator odds at cut-off level.
- **Price:** Explore €0 (5 searches/month, browse past funded projects), Match €49/month (success estimates with sources, similar funded projects), **Advisor €149/month "for grant consultants"** (25 client profiles, 5 users, weekly digest per client). Subscription only.
- **Coverage:** all EU programmes on the Funding & Tenders Portal, plus national and regional calls for Spain, Portugal, France and Germany. **Not covered: national schemes in other countries, loans and equity via intermediaries, private foundations.**
- **Not shown on their pages:** effort in hours, value per hour, word-for-word rule quotes, per-check pricing, API or agent access.

### Other tools found with Keenable (checked 3 December, short)

- **grant.fund:** "A decision system for founders of pre-seed and seed startups in Europe", 18-field company "Passport", screened against 4,095 EU, national and regional programmes. €149/month, or €99/month billed annually.
- **Criteri (criteri.ai):** evaluates a **proposal draft** against Horizon Europe and Horizon 2020 history. €24–29/month for individuals, with a Pro plan for consultants; credits per evaluation (€1.20 overage).
- **Spinbase (spinbase.eu, by Finnish Spinverse):** AI search across 38 EU programmes, pre-screens calls and partners, links each call to CORDIS projects. Used by VTT. EU programmes only.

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
- **CREEM credits (corrected about 11:20):** CREEM **has** a REST Customer Credits API, so CREEM holds the balance. Create an account per customer, then `credit` / `debit` with a required `idempotency_key` (debit below zero → `insufficient_balance`), `reverse` a debit to refund it, and `entries` for the full history (a usage page for free). Exact calls are in `PROJECT_CONTEXT.md` under CREEM. My earlier "no REST credits API" note was wrong.
- **CREEM Agentic Marketplace:** agents search listings and buy; invitation only. A credit-pack product with the customer-credits add-on puts credits on the buyer's CREEM account, and our API debits them. **This is the "agent that sells to agents" story with no extra payment code. Ask CREEM staff to switch it on for our test store.**
- **CREEM checkout:** `POST https://test-api.creem.io/v1/checkouts` with `product_id`, `request_id`, `success_url`, `metadata`; response has `checkout_url`. Webhook header `creem-signature` = HMAC-SHA256 hex of the raw body. Event `checkout.completed`.

## Keenable research results (run today with Keenable's keyless public search and fetch)

Keenable found every source below in 1–2 seconds per query, including a PDF and pages GrantMatcher can't reach. That itself is demo material.

- **All 35 EIC Accelerator winners** (May–July 2026 cut-off, published 16 November): company, project, description, funding type, website, country, from the official PDF. Saved in `research/eic-accelerator-winners-2026-nov.md`. 6 Nordic winners, 1 Finnish (Carbonaide Oy); about 15 in climate, energy or circular tech. **Four rows in the official PDF have a wrong website** (`www.consumers-protection.org`), so the card must not trust funder data blindly.
- **EIC effort, for the hours estimate:**
  - Short proposal: Part B "max. 10 A4 pages" (Work Programme 2027 info day). The older FAQ says 12 pages, a 10-slide deck and a 3-minute video.
  - Full proposal: "a 20 page form expanding on the short proposal template, pitch deck in PDF, implementation plan, financial information, Letters of Intent, FTO analysis & a 3 minutes" video (EIC page).
  - Interview: a 10-minute pitch in a 45-minute jury interview (noxi.ai blog, unverified).
  - 2027 cut-offs start 20 January 2027 (noxi.ai, matches Alex).
- **Best EU call for our sample company: EIC Accelerator Challenge "Climate-Neutral and Smart Cities", €50M**, which supports "building retrofits and **district energy**, renewable integration, smart grids, **waste-heat use**…" (rasph.com summary; official page: https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator/eic-accelerator-challenges-2027/climate-neutral-and-smart-cities_en).
- **Finnish calls for cleantech** (Business Finland, the national calls GrantMatcher doesn't cover):
  - **Clean Energy Transition Partnership (CETP) 2026:** €5M for Finnish parties, €200k–800k per Finnish sub-consortium, consortium required.
  - **Driving Urban Transitions (DUT) 2026:** cities' transition, which fits district heating.
  - **EU Innovation Fund's first SME call** (Business Finland news, 17 November 2026): grants for clean-transition investments.
  - Alex's creative-industries call (30 November 2026 – 1 March 2027, €9M) is real but doesn't fit a cleantech company.

### Round 3 (about 11:15): national and partnership calls have published numbers

- **CETPartnership Joint Call 2025** (official news, 2 July 2026): **378 pre-proposals → 121 invited → 109 eligible → 50 funded** (about 13% from the first stage, 46% of eligible full proposals). "Call Module 6 (**Heating and cooling technologies**)" is one of the three modules with the most funded projects. Each funded project has its own page with its call module on https://cetpartnership.eu/projects, so a winners table can be built with SELECT. Business Finland funds the Finnish partners (2026 call: €5M for Finnish parties, €200k–800k each). Source: https://cetpartnership.eu/news/cetpartnership-selects-projects-for-funding-under-joint-call-2025
- **DUT Call 2025** (official news, July 2026): **244 applications asking ~€278M → 102 invited → 39 funded (~€46M)**, about 16%. All 39 project names are listed on the page. Source: https://dutpartnership.eu/news/39-projects-suggested-funding-dut-call-2025
- Both partnerships publish on their own sites, not as standard Funding & Tenders Portal topics, so GrantMatcher probably doesn't cover them. *Unverified: check GrantMatcher's search before claiming it.*
- **A real Finnish "winner like you" for a district-heating company: Polar Night Energy** (sand-battery heat storage for district heating networks, e.g. with Lahti Energia). It ran a **€4.2M R&D project, half covered by a Business Finland grant** (polarnightenergy.com, electricityinfo.org), and took part in **NewSETS**, funded through ERA-Net SES, the programme that came before CETP. Business Finland also features it as a case study (21 May 2025).
- **Business Finland funding database** (https://tietopankki.businessfinland.fi/anonymous/extensions/projectfunding/projectfunding.html): every funding decision 2016–2026 at project level, filterable by sector and region, with **XLS and CSV export**. It's an interactive app that Keenable can't read, so the plan is to **download the CSV once** (energy and cleantech sectors), load it into SQLite, and use it for "Winners like you" on Finnish calls. Nobody else uses this data next to a call.

### Round 4 (about 11:20): call status, rules and demand

- **CETP 2026 call has closed** (8 June – 8 October 2026, Business Finland page). It's the partnership's **fifth yearly call**: pre-proposals opened mid-September in 2022, 2023 and 2024, then **June to October in 2025 and 2026** (full table with sources in `research/cetp-district-heating-winners.md`). So for our sample company the verdict is **"Opens again around June 2027: find partners now"**. That shows "calls that aren't open yet" from published pages, without Time Machine. Business Finland rules for Finnish companies in CETP: "for SMEs, at least EUR 100,000" project budget, "has secured total financing for the duration of the project", maximum 36 months, consortium required.
- **DUT Call 2026** opened 1 September 2026 (fifth DUT call; tacr.gov.cz, errin.eu). Deadline still to check.
- **EIC Challenge "Climate-Neutral and Smart Cities", official text** (EIC page): under "Energy and Buildings" it lists "smart energy management to harness the **waste heat** from buildings, transport, and industry via **smart thermal networks**, phase-change materials, or heat-exchange hubs to power districts" and "thermal storage". It says applicants are "strongly encouraged to engage with at least one of the cities that are part of the Climate-Neutral and Smart Cities Mission and secure a clear commitment, in the form of a letter of intent". **A perfect quoted rule for the card** (our sample company: "unclear: no Mission-city letter found").
- **EIC 2027 dates and budget** (EIC Work Programme 2027 info day PDF): Accelerator €578M, full-proposal cut-offs **20 January, 17 March, 1 September, 4 November 2027**; the four Challenges share €150M (Smart Cities €50M). Grant below €2.5M, generally 70% of eligible costs, plus optional equity €1–10M (evolutioneurope.eu).
- **Business Finland demand** (news, 22 June 2026): a record **"over €800 million"** applied for in the first half of 2026, almost as much as all of 2025; **"about 60% of companies' funding applications" got a positive decision**; some approvals pushed to January 2027; the 2027 budget rises to almost €1 billion. Pitch line: *more money and more applicants, so choosing the right call matters more.*

### Round 5 (about 11:25): real "winners like you" for the CETP card

Details and links in `research/cetp-district-heating-winners.md`.

- **Three funded CETP projects in district heating:** TRAINING (2022, NTNU-led, Norway, Sweden and Germany, €1.63M), **REBUILT (2023, led by VTT Finland**, Finland, Norway and Germany, €2.15M), NewHeatIntegrated (2022, Fraunhofer-led, with a Finnish partner, €1.28M). DUT's PEDPower (2025, VTT-led) is also about district heating and waste heat.
- **The closest company to our sample: Utilifeed (Sweden)**, an "AI-powered digital twin" for district heating. It was a **partner** in TRAINING; earlier it had a **Vinnova grant of SEK 300,000 (2017–18)**.
- **The insight the card can show:** winners like you **joined a research-institute-led consortium** (NTNU, VTT, Fraunhofer) with 3 countries, and got a **small national grant first**. Verdict line: *"Don't apply alone: join a VTT-led consortium, start partner talks now for the June 2027 call."* This turns "winners like you" from a list into advice, which GrantMatcher's odds adjustment doesn't do.
- **Business Finland money in this module:** €5M (CETP 2025 funding overview). **Effort:** pre-proposal max 10 pages, then a full proposal with IPR, data management, gender and risk sections.
- **National data beyond Finland:** Vinnova publishes funded projects (coordinator, amount, dates) on its own pages, which Keenable reads. Same "national data nobody else shows" edge for Sweden.

### Round 6 (about 11:30): effective deadline and hours, for Koko's ideas 2 and 4

**Effective deadline for EIC (Koko's idea 4), with real dates:**
- Rules (EIC Work Programme 2027 info day PDF): short proposals "submitted anytime (batches every month - reply within 4-6 weeks of batching date)"; full proposals at the cut-offs 20 January, 17 March, 1 September, 4 November 2027, and only "with a GO in hand" (EUnita's 2027 analysis). The last short-proposal batch was **1 December 2026** (EUnita).
- **Our calculation:** a company starting today (3 December) misses the 1 December batch. The next batch is 1 January 2027, with a reply between about 29 January and 12 February, which is after 20 January. So **20 January is already out of reach**; the realistic target is **17 March 2027**, with the short proposal in **before the 1 January batch (29 days from today)**.
- Card line: *"Stated deadline: 20 Jan 2027 (48 days). Effective: 17 Mar 2027, short proposal due before 1 Jan (29 days)."* Mark it "(derived)", as Koko suggests.

**Effort in hours (Koko's idea 2):** published estimates vary widely, so the card should show a range and the working.
- EIC Accelerator: "can easily consume **300-500 hours**" (grantalist.com, first-person article); "**120 to 200 founder hours** per serious proposal… an estimate, not a published figure" (startupik.com); "6 weeks could be considered a minimum" for a 30-page EIC document (emdesk.com). Consultant quotes around **€20,000** (LinkedIn article by a founder who declined).
- EIC documents to price per item: short proposal (Part B max 10 pages, 10 slides, 3-minute video), full proposal (20-page form, pitch deck, implementation plan, financial template, lump-sum budget table, Freedom to Operate analysis, letters of intent, CVs), jury interview in Brussels (travel not reimbursed). Sources: EIC page, ipernovation.eu (a verified EIC evaluator).
- Extra costs the EIC never pays back: a consultant's success fee "is not an eligible cost"; jury travel isn't reimbursed (ipernovation.eu citing the EIC Board and the Guide for Applicants).
- CETP: pre-proposal max 10 pages, then a full proposal; consortium work adds time.
- Business Finland: "one to three months from first conversation to a submission-ready application" (brnsftcapital.com, a Finnish grant consultancy for AI projects).
- **€ per hour, recalculated with a 250-hour midpoint:** €2.5M × 7.7% ÷ 250 h ≈ **€770 per hour of writing** (my earlier 120 h gave ~€1,600; show the range).

**Pain signal for the pitch:** the European Commission's interim evaluation of Horizon Europe found that **44% of applicants consider their application costs disproportionate** (Science|Business "Data Corner", from the search snippet; the article itself didn't load, so recheck before it goes on a slide).

**A possible first customer:** brnsftcapital.com is a Finnish consultancy that writes Business Finland applications for AI projects and blogs about whether consultants are "worth the fee", exactly the people who screen prospects before taking them on.

### Round 7 (about 11:35): Nordic national winners are public too

Details in `research/nordic-national-winners.md`.

- **Vinnova (Sweden)** publishes one page per funded project and **Innovationsfonden (Denmark)** a filterable list of every grant; Keenable reads both. Together with Business Finland's CSV, that's national winner data for three Nordic countries, none of which GrantMatcher covers.
- **Closest real winner to our sample company:** Vinnova case 2025-01019, Umeå Energi + Umeå University, an **AI decision-support system that predicts boiler leaks** in combined heat and power plants, designed to meet the **EU AI Act's rules for high-risk AI in energy supply**. That gives the card a concrete tip: *"similar funded projects addressed AI Act compliance; say how you will"*.
- **The same funding ladder shows up again:** Solstice Energy Storage (sand heat storage) got a Danish **Innofounder** grant in 2025–26, then won Startup 4 Climate 2026 and was an E-Prize finalist; Utilifeed went from a Vinnova grant to a CETP consortium.

### Round 8 (about 11:35): market size and pricing proof

**Consultants already sell this screening, at 100× our price:**
- **Growflow** (Finnish grant consultancy) price list: "**EU Navigator – nopea esiselvitys**" (quick pre-study of EU funding options) **€490–990**; application support €490 / €990 / €1,990 per month depending on tier, typically 2–8 months, plus a success commission. https://growflow.fi/hinnasto
- **Fundwiser** (Finnish EU-grants consultancy) sells "Kelpoisuusarviointi… **Go/no-go -päätös**" (eligibility assessment and go/no-go decision) and starts every client with a free 15-minute call. Its own figures: "50+ pages per application", "12% average success rate", "6-8 weeks without help". https://fundwiser.eu/fi
- grants.fi offers "maksuton konsultointi" (free consultation) to win clients. (Alex already found CC Advisory: €120/hour, €2,850 per application, 3–5% success fee.)
- **Pitch line:** *"Consultants charge €490–990 for a funding pre-study, or do it free to win the client. Our check gives them the sourced answer for €5."*

**How many decisions a year (market size):**
- **Business Finland 2024:** 4,947 applications, **2,075 rejected**, 3,318 funded projects, 2,413 companies; €875M requested, €610M granted (Results and Impact 2024 PDF). 2023: 7,453 applications, 4,435 funded.
- **EIC Accelerator:** about 17,600 short proposals 2021–2026 (rasph.com / Reddit, unofficial); winners per year 227 (2022), 172 (2023), 139 (2024), 101 (2025) (strata.team, unofficial).
- Rough sizing (our estimate): Finland alone has ~5,000 Business Finland applications a year; if a consultant screens 2–3 calls per applicant, that's 10,000–15,000 checks a year in one country, before EU calls.

**Pain, from the Commission itself** (Horizon Europe interim evaluation, SWD(2025) 110, survey of 17,254 participants, as reported by upsmart.digital): **32%** find applying to Horizon Europe more burdensome than Horizon 2020; **48%** spend more than 10% of their project budget on administration. Use these on slides; the "44% say application costs are disproportionate" figure from round 6 is still unconfirmed.

**New competitor-ish:** Fundwiser is a consultancy (human service), not software; it's a potential **customer**, not a rival.

### Round 9 (about 11:40): another competitor, and our sharpest edge

**AllGrants** (https://allgrants.eu, also at grants.dealflow.eu, built by **Dealflow**, Lisbon, founded 2020):
- "Tell us your website. We'll find grants that fit your company and show you what it takes to apply." 1,407–1,499 open EU and national grants. "We analyse your company, the call, **previous winners** and what it takes to build a strong application."
- **Free.** It earns from Dealflow's grant-writing team ("Grant Quality Check & Grant Writing").
- Its "national" grants appear to be multi-country programmes (EIT, Eureka); a Keenable search found **no Business Finland calls** on AllGrants (not proof, but a signal).
- Their stat for slides: "Of 82,838 proposals submitted to EU calls, 12,754 were funded" (15%).

**The pattern across every competitor:** each one is also a consultancy selling its own writing:

| Tool | Also sells |
|---|---|
| AllGrants | Dealflow grant writing |
| GrantMatcher | "Work with our experts" |
| Granter | AI Grant Consultant, €1,500/year + success fee |
| EUnita | Consultancy (cascade funding, audit readiness) |

**So our sharpest edge for the consultant customer is neutrality.** An independent consultant who screens a prospect with AllGrants or GrantMatcher hands that lead to a competitor's writing team. We sell **only the check, never the writing**, so consultants can use us safely and resell the result. Pitch line: *"Every grant tool is a funnel for its owner's consultancy. We're the only one consultants can use without feeding a competitor."* (Check this claim against any new tool before saying "only".)

**Updated edge ranking:** (1) neutral, pay-per-check tool for consultants, payable by agents through CREEM; (2) Nordic national calls read live (Business Finland, Vinnova, Innovationsfonden), plus partnership calls (CETP, DUT); (3) effort hours, € per hour and the effective deadline; (4) "how winners like you got in" (consortium lead, funding ladder), not just a list; (5) rules quoted word for word and checked against the page.

### Round 10 (about 11:40): Finnish EIC winners for the EIC card

- **eiceu.com lists every EIC Accelerator winner by country, each with its own report.** Finland: **63 companies, 66 awards, 5% of all winners, rank 9 of 33** (https://eiceu.com/countries/finland). Keenable read the full table (company, project, cut-off, funding type, status, report link).
- **Finnish winners closest to our sample company** (AI or diagnostics in energy):
  - **CeLLife Technologies Oy:** battery diagnostics with a new impedance signal-processing system (March 2025, blended finance).
  - **Geyser Batteries Oy:** aqueous power batteries for the energy system (March 2025).
  - **SKYFORA Oy:** weather intelligence for decisions (won October 2022 **and** March 2026).
  - **Carbonaide Oy:** CO2-cured concrete (July 2026). Its own news page confirms the award: https://carbonaide.com/news/carbonaide-selected-for-european-innovation-council-eic-funding
- **Card line for EIC:** *"63 Finnish companies have won the EIC Accelerator; 4 are in energy diagnostics or grid tech, like you. SKYFORA won twice."* (Our classification of the descriptions; link each one.)
- **Note:** eiceu.com is an EIC-only winners database, so it's a data source and an EIC-only competitor for "past winners", not for national calls. A stale search snippet said "42 companies", so the live page count (63) matters; read pages live, don't trust snippets.

### Round 11 (about 11:40): national coverage map of every competitor

- **Granter QuickMatch:** "The QuickMatch grant search for **Europe and Portugal** is free" (recaply.co); launched at Web Summit 2025 as "the first free AI tool… Just simply enter your company's URL" (Granter's Instagram). Granter's full platform: "a paid yearly subscription from €1,500" (recaply.co); one analysis cites "a database of more than 8,000 grants" (fundraisingfox.com). All **[unverified]** (third-party pages; granter.ai/quickmatch returned no text).
- **National coverage, side by side** (for a pitch slide or Q&A):

| Tool | National calls covered | Source |
|---|---|---|
| GrantMatcher | Spain, Portugal, France, Germany | its data-sources page [checked] |
| Granter QuickMatch | Portugal | recaply.co [unverified] |
| EUnita | Romania | competitor check [checked] |
| AllGrants (Dealflow) | Multi-country programmes (EIT, Eureka); no Business Finland calls found | Keenable search [signal, not proof] |
| eiceu.com | EIC only | its country pages [checked] |
| **Us** | **Finland, Sweden, Denmark** (Business Finland, Vinnova, Innovationsfonden) + partnerships (CETP, DUT), read live | research files [checked] |

- **For `FINAL_PLAN.md` (not yet in it):** round 9 (AllGrants; every competitor is also a consultancy, so neutrality is our edge with consultants) and round 10 (63 Finnish EIC winners on eiceu.com; CeLLife, Geyser Batteries, SKYFORA closest to the sample company).

### Round 12 (about 11:45): closing the "to check" items in FINAL_PLAN.md

- **DUT Call 2026: closed for new applicants.** Pre-proposals 1 September – **17 November 2026, 13:00 CET**; full proposals (by invitation) due 15 April 2027; "most projects are expected to request around €1–2 million" [checked: https://dutpartnership.eu/calls/dut-call-2026 and the call text PDF; €1–2M from transition-pathways.europa.eu]. On the free list it becomes "closed; expect DUT 2027 around September 2027 (derived from 2025 and 2026)".
- **EIC effective deadline now rests on primary sources:** the EIC's own 16 November announcement says short proposals are "grouped into monthly batches, with evaluations starting in the first week of each month" and "Applicants receive the results… within 4 to 6 weeks" [checked, EIC news page]; the Funding & Tenders portal says "the next EIC Accelerator 2027 opened for submissions on 10 November 2026" [checked, F&T topic JSON for HORIZON-EIC-2026-ACCELERATOR-01]. The 1 December batch date itself is still only from EUnita, but it follows from "first week of each month".
- **Polar Night Energy, confirmed on Business Finland's own case page:** Business Finland "has been backing the company since its early days", starting with **Tempo funding** ("designed to help startups under five years old prepare for international growth"); its current heat-to-power development "is supported by Business Finland" [checked: https://businessfinland.fi/en/services/Advice-and-market-information/data-bank/cases/2025/energy-stored-in-sand-polar-night-energy-builds-the-future]. The "€4.2M, half from Business Finland" figure is still only from the company's site and electricityinfo.org [unverified].
- **Another funding ladder for the card:** Polar Night went **Tempo (early-stage Business Finland grant) → Business Finland R&D funding → industrial-scale projects**. Today's equivalent of Tempo looks like the **Sprint Grant** ("for small companies seeking rapid international growth", continuous since 1 September 2026) [our inference; checked that the Sprint call exists]. Card line for the sample company: *"Winners like you started with a small Business Finland grant: look at Sprint first."*

### Round 13 (about 11:45): two more calls for the seed catalogue, and four kinds of verdict

**Business Finland Sprint Grant** (continuous since 1 September 2026) [checked: https://businessfinland.fi/en/services/funding/calls/2026/ongoing-sprint-grant-funding]
- "Companies can apply for funding for a project with an estimated cost of **100,000–133,334 euros**. The Funding Agency's funding covers **75%**… a company can apply for funding of **75,000–100,000 euros**." De minimis grant, not repaid.
- Rules to quote: "small company… fewer than 50 people and… annual turnover or balance sheet total not exceeding 10 million euros"; "must have at least **50,000 euros of equity financing** on its balance sheet"; "At least one person from the team must work full-time"; "Seventy percent of the funding is paid in advance if the beneficiary is less than five years old". Meet a Business Finland expert before applying.
- Sample company (8 people, €1.2M seed, founded 2025) **passes every rule** → verdict **"Apply"**. This is also the "winners like you started here" step (Polar Night began with Tempo, Sprint's predecessor).

**EU Innovation Fund SME call (IF26), published today, 3 December 2026** [checked: https://climate.ec.europa.eu/areas-action/eu-funding-climate-action/innovation-fund/calls-proposals/if26-sme-call_en and https://transition-pathways.europa.eu/adv-man/news/smes-can-start-preparing-first-innovation-fund-call-reserved-them]
- "First Innovation Fund call reserved for" SMEs; **planned budget €200 million**; projects with "**capital expenditures between €2.5 million and €20 million**"; SMEs only (consortium members all SMEs); EU-27, Iceland, Norway.
- Two rounds: deadlines **end of March 2027** and **end of September 2027**; online Info Day 10 December 2026; 25-minute orientation dialogues 7 December 2026 – 11 February 2027.
- Design: "fewer documents", "a semi-automated tool to calculate greenhouse gas avoidance", "support for projects that may carry more risk".
- The Innovation Fund overall "has so far committed more than **EUR 18 billion to around 380 projects**".
- Sample company is AI software, no plant, so the €2.5M capex floor **fails** → verdict **"Don't apply: this call funds capital projects (≥ €2.5M capex)"**. Good demo moment: the tool saves a consultant from chasing today's headline call.

> **Correction (about 11:55): don't build the free list from this table.** The recommendation is a paid field (hard rule 4 in `FINAL_PLAN.md`). The free list shows only title, funder, deadline, amount, fit reason and open / not-open status. The four verdicts below appear **only on the paid cards**, one per unlocked call.

**The four paid cards for the sample company give four different verdicts** (each from a real call with quoted rules):

| Call | Verdict | Why |
|---|---|---|
| Business Finland Sprint Grant | **Apply** | Passes every rule; €75–100k; "winners like you started here" |
| EIC Accelerator Challenge: Smart Cities | **Apply, after one fix** | Mission-city letter of intent unclear; effective deadline 17 March 2027 |
| CETPartnership Heating & cooling | **Not open yet: find partners** | Opens around June 2027; consortium required; winners joined research-institute-led consortia |
| EU Innovation Fund SME call | **Don't apply** | Capex floor €2.5M; published today |

**What this means for the demo:** the second call should be **CETP (Heating and cooling module)**. It has a full funnel with real numbers, a module that fits our sample company, a Finnish funding route through Business Finland, and a Finnish lookalike winner (Polar Night Energy). It also has a rule our sample company **fails or can't confirm**: CETP needs a **transnational consortium**, which makes a good "don't apply yet: find partners first" verdict. The 2026 call closed on 8 October 2026 (see round 4), so the verdict becomes "opens again around June 2027: find partners now".

## Demo

- **Company:** a fictional sample startup with a Lovable site: Finnish, Espoo, seed stage, 8 people, AI that predicts failures in district heating networks, TRL 6, pilot with two utilities. Footer says it's a sample made for a hackathon. Calls, rules, odds and winners are real.
- **Calls (revised):**
  1. **EIC Accelerator Challenge: Climate-Neutral and Smart Cities** (EU). Real winners and odds (453 → 88 → 35). Verdict: "Apply, but strengthen novelty first". GrantMatcher covers this one too, so it proves we're as good on EU calls.
  2. **CETPartnership, Heating and cooling module** (funded in Finland by Business Finland). Funnel 378 → 121 → 50. Lookalike: Polar Night Energy. Verdict: "Not open yet: it comes back every year (June since 2025). Find at least two partners from two more countries now (3 partners, 3 countries required)". This is the "only we read this" moment.
- **Flow:** paste URL → list of calls → open EIC → locked card → buy credits with a CREEM test card → unlock → card. Cached copy for bad wifi.

## Build plan

The detailed, task-by-task plan (shared types, endpoints, tests, owner per task) is in `docs/superpowers/plans/2026-12-03-grant-verdict.md`. In short:

- **Task 0 (30 min, one person):** Next.js skeleton, shared types, mock data, stub endpoints. Everyone pulls and builds in parallel.
- **A, data:** Keenable client, scan, verdict (rules, odds, winners like you, effort), offline cache, Time Machine if enabled.
- **B, payments + hosting:** CREEM credit account (CREEM holds the balance), paid verdict endpoint, CREEM checkout + webhook + return-page fallback, Verda hosting.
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

1. **Do we reposition around "Nordic and national calls, read live from the web"?** GrantMatcher already covers EU programmes with winners and odds. My vote: yes.
2. Fictional sample company or real Finnish companies with register data?
3. €5 or €10 per check? (GrantMatcher's consultant plan is €149/month for 25 clients, about €6 per client per month.)
4. Does the free call list stay in the demo, or do we start from company + call like Alex?
5. Who asks Keenable (Time Machine) and CREEM (REST credits, Agentic Marketplace) today?
