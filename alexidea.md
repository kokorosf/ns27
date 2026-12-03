# Greenlight: a go/no-go check for grants, paid per check

Working name, change it freely. Arctic Express hackathon, main track (Keenable × CREEM). Written 3 December 2026, about 11:00. Submission is at 18:00.

## The idea in one paragraph

Funding consultants give every prospect a free first assessment: is this company fundable, and is this call worth applying to? They do it by hand and unpaid. Greenlight automates that assessment. The consultant enters one company and one funding call and gets a sourced verdict card in about 20 seconds. Keenable supplies every fact on the card. CREEM meters it: prepaid credits, one credit per check, returned if the check cannot be verified. An AI assistant can call the same check and pay from the same credits.

## Who it is for

The owner or partner of a small success-fee funding consultancy. Finnish examples: CC Advisory, Kasvurahoitus, Momentum Helsinki, grants.fi.

- They offer a free initial assessment ("maksuton alkukartoitus") to every prospect.
- CC Advisory publishes its prices: €120 an hour, €2,850 per application, 3–5% success fee.
- The free first call is typically 30 minutes. Across about 40 consultancy websites in Finland, Germany, the Netherlands and the UK the stated length runs from 15 to 60 minutes. At €120 an hour that is about €60 of unbilled time per prospect, before any follow-up work.
- Volumes are real: Momentum Helsinki says it goes through hundreds of companies a year, and Subsidiebureau Nederland says it runs several subsidy scans every day.
- Most prospects are turned away: the UK firm Tatton Consulting says it partners with one or two of every ten businesses that approach it.
- A wrong "yes" costs them weeks of work that is only paid if the grant is won. Business Finland handled 4,946 applications in 2024 and rejected about a third (35% of innovation funding, 34% of business funding applications).

## What the check returns

| Section | What it shows | Where it comes from |
|---|---|---|
| Company facts | Business ID, age, legal form, industry | Finnish company register (free open API) |
| Financial health | Revenue, result, staff, equity ratio; flags for SME status and "company in difficulty" | Public company-info pages, read with Keenable |
| What it does | Product, customers, stage | Company website, read with Keenable |
| Call rules | Each rule quoted in the original language, marked pass / fail / unknown | Funder's own page, read with Keenable |
| Odds | Applications against budget or awards in past rounds | Results pages and press releases, found with Keenable |
| Past winners | Who won last round, by country and sector | Awards pages and PDFs, read with Keenable |
| Verdict | Go, no-go, or the one open question that decides it | Claude, from the sections above |

Two rules we hold ourselves to:

- Every quoted rule is checked to appear word for word in the page we fetched. A rule that fails this check is not shown.
- We do not predict wins. Odds are past-round numbers with links. Where a funder publishes nothing, the card says "not published".

## The actual edge

1. **It reads the live web, so it covers calls no database covers.** The tools that show past winners (Criteri, Spinbase) are built on the EU's Horizon project database and stop there. National, regional and small EU calls publish results on their own pages and in press releases. We found those numbers with Keenable; nobody shows them next to the call.
2. **It starts with the company, the way consultants do.** Finnish consultants screen the company's finances from register data before anything else. Existing tools start from the call or from a proposal draft.
3. **One check, no subscription.** Every European competitor we found sells a monthly plan (Granter €100, grant.fund €99–149, Criteri €29–399). We found no standalone paid check.
4. **It is ready for agents.** The same check runs over MCP and spends the same credits.

Be honest if asked: this is not a deep technical moat. The edge is coverage, packaging and pricing. It compounds a little, because each call is profiled once and reused for every later check.

## What is already tested (today, with our Keenable key)

| Test | Result |
|---|---|
| Rules from a Business Finland call page | Every rule and exclusion extracted, 3.6 s for two pages |
| Finnish press release, answered in English with the Finnish quote | Worked |
| EU Funding & Tenders portal page (JavaScript-only) | Keenable read it; a plain fetch returns only the title |
| EIC Accelerator results page | 453 proposals, 88 interviews, 35 funded, in 1.5 s |
| EIC winners list (PDF) | 35 companies with country counts; 1 Finnish, 3 Swedish, 2 Danish |
| Profile 11 past winners from their own sites, one Fetch call | 11 of 11 pages returned, 6.4 s |
| Same with SELECT, with verified quotes as evidence | 10 of 11 profiled, 26 s, $0.10 |
| Public financials for a Finnish company | Revenue, result, staff, equity ratio found |
| Finnish company register API | Works without a key |
| Time Machine | Not enabled for our key (HTTP 403) |

## What we build

**Must have**

1. The check: company name or URL plus call URL in, verdict card out.
2. CREEM: test store, a credit-pack product, checkout, webhook, credit account, one debit per check, reversal when verification fails.
3. Web app: new check, the card, and a usage page showing balance and every debit and reversal.

**Should have**

4. MCP server exposing the check. With no credits it answers "payment required" plus a checkout link.
5. A short list of open calls for the company, searched on a few funders' own sites.

**Stretch**

6. "Who fits this call?": a list of companies that pass a call's rules, built with SELECT.
7. Winners table with quoted evidence through SELECT.

**Not today**: logins, roles, invites, per-client budgets, the monitoring agent. They go in the pitch as roadmap.

**Data model**: a workspace (the agency) owns the credits and the checks. Consultants are members. Reopening a check is free; re-running it costs a credit. Call data is shared across all customers; company data and verdicts stay private to the workspace.

**Keys**: keep them in environment variables (`KEENABLE_API_KEY`, `CREEM_API_KEY`, `CREEM_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY`) and put `.env` in `.gitignore`. The repo must be public, so no key may ever be committed.

## Demo cases (real data, already found)

| Call | Why it is good | Numbers |
|---|---|---|
| Business Finland, R&D funding for creative industries | Finnish, national, open until 1 March 2027. No competitor shows its past rounds | €9M a year. 2025: 78 applications asking nearly €23M. 2026: 71 asking just over €14M |
| EIC Accelerator | Every judge knows it. Next cut-off 20 January 2027 | Last round 453 → 88 → 35 funded, one Finnish |

Pick one real Finnish company for each (a game or design studio for the first, a deep-tech startup for the second) and run both before the pitch. Cache the results so a slow network cannot break the demo.

## Demo script (1:30)

| Time | What we show | What we say |
|---|---|---|
| 0:00 | Title | "Funding consultants give away an hour of screening to every prospect. We do it in 20 seconds, with sources." |
| 0:15 | Enter company and the Business Finland call; card appears | Point at three things: the financial flag, one rule with its Finnish quote, and "71 applications for €9M last round" |
| 0:50 | Balance is zero; pay with the CREEM test card; credit arrives; usage page shows the debit and one reversal | "One credit per check. If we can't verify it, the credit comes back." |
| 1:10 | The same check run from Claude over MCP, or the EIC card with past winners if MCP is not ready | "Consultants first. Then accountants with 200 clients each, and any assistant that can pay." |

For the 2:30 final, add the EIC card and one sentence on the growth path. Keep a screen recording as backup.

## How it scores on the five criteria

| Criterion (20 each) | Our case |
|---|---|
| Technical execution | A real pipeline on live data: register API, Keenable Search, Fetch and SELECT, Claude verdict, quote verification, CREEM ledger |
| CREEM + Keenable integration | Every fact on the card comes through Keenable. CREEM is the meter: credits, debits, reversals, shown on screen. Remove either and nothing works |
| Business logic | A named customer with published prices, a price anchored to existing products, cost under €1 per check (our estimate) |
| Creativity | Not another grant finder. A go/no-go check that finds odds in press releases, refunds what it cannot verify, and can be paid for by an agent |
| Demo | Live, local and concrete: a Finnish call, real numbers, and a judge can name a company |

## Pricing

- €10 per check, sold in packs. A self-serve readiness check sells for £29 in the UK, and one with expert review for £129.
- Later: watching a client company, priced per client per month. grants.fi already sells monitoring to clients at €110 a month.

## Likely questions

- **"Granter already does this."** Granter sells applicants a €100 monthly radar with eligibility checks. It shows no past-round numbers and sells no single check.
- **"Criteri shows past winners."** For Horizon only, and it scores a proposal draft. We check the company, and we cover national calls.
- **"Checks are free today. Why pay?"** Free for the client, not for the consultant. It costs them unbilled time on every prospect.
- **"Consultancies already have eligibility quizzes on their sites."** Those are fixed questionnaires. Ours reads the actual company and the actual call and returns sources.
- **"Isn't the market small?"** Consultants are the first customer. Growth comes from accountants and banks screening whole client books, from running the engine in reverse to find companies that fit a call, and from new countries without building a database.
- **"How do you know the verdict is right?"** We don't predict. Rules are quoted and verified against the page, odds are published numbers with links, and gaps are shown as gaps.
- **"Why Keenable and not a scraper?"** It reads JavaScript pages and PDFs, handles Finnish, returned 11 sites in 6 seconds, and SELECT returns quotes it has verified.

## Weak spots we know about

- The volume and time figures are consultancies' own website claims. No source gives the internal minutes spent per screening, so still ask a consultant.
- Many consultancies already put a 30-second to 2-minute eligibility quiz on their website. That shows demand for automating the first assessment, and it is also what we will be compared with.
- Most of a go/no-go is the consultant's own knowledge (capacity, strategy). Our card informs the decision; it does not make it.
- Business Finland publishes applications per call but not how many were funded, and no per-call winners list.
- Some supporting figures came from search snippets. Recheck any number before it goes on a slide.
- CREEM does not allow marketplaces with third-party payouts or success-fee style charging. We charge per check only.

## Sources for the customer figures

Found with a Keenable SELECT query over 1,910 pages; the quotes were verified against the pages by the tool, not opened by hand.

- Momentum Helsinki, "käydään läpi satoja eri yrityksiä vuosittain": https://momentumhelsinki.fi (the firm also arranges loans, so the figure is not grants only)
- Subsidiebureau Nederland, "voert dagelijks meerdere subsidieonderzoeken uit": https://subsidiebureau-nederland.nl/vrijblijvend-subsidieonderzoek
- Tatton Consulting, "For every 10 businesses that approach us for funding support, we'll go on to partner with just one or two": https://ukgrantfunding.co.uk/why-a-great-business-isnt-always-a-grant-fundable-business
- GrantUp, "a meaningful share of enquiries are declined on the first call": https://grantup.co.uk/faq
- Business Finland annual accounts 2024, applications and rejection rates: https://businessfinland.fi/globalassets/finnish-customers/about-us/tulosohjaus/bf_tilinpaatos_2024_saavutettava.pdf
- CC Advisory prices: https://ccadvisory.fi/palvelut-ja-hinnat/

## To do right now

- Ask Keenable staff to enable Time Machine for our account.
- Ask CREEM staff whether their Agentic Marketplace can be switched on for our test store.
- Ask a mentor or a grant consultant: how many prospects do you screen a month, how long does each take, would you pay €10 to skip it?

## Rough timeline

| Time | Work |
|---|---|
| 11:00–11:30 | Lock the idea, set up repo and keys, create the CREEM test store |
| 11:30–14:30 | Build the three must-haves in parallel |
| 14:30–15:30 | Join the parts, run and cache both demo cases |
| 15:30–16:30 | MCP server, then the list of calls |
| 16:30–17:15 | Record the 2-minute video, write the description and README |
| 17:15–18:00 | Rehearse, buffer, submit |
