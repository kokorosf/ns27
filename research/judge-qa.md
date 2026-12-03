# Judge Q&A: hard questions, short answers (for the 1:30 Q&A)

For Koko (track C). Each answer is written to be **said in about 15 seconds**, followed by the fact behind it and where it comes from. Facts are from today's research; labels as in `FINAL_PLAN.md` ([checked] read on the page today, [unverified] snippet or third party, [derived] our calculation). Grouped by the five judging criteria.

---

## Business logic (would someone pay, does the price make sense)

**1. "Checks are free today. Consultants give a free first call. Why would anyone pay?"**
> "Free for the client, not for the consultant. Every prospect costs them half an hour of unpaid screening, and some sell it as a pre-study for €490 to €990. We give them the sourced answer for €5."
- Free first call typically 30 minutes [checked by SELECT] (Alex). Growflow "EU Navigator – nopea esiselvitys" €490–990 [checked]. CC Advisory €120/hour [checked]. €5 ≈ 2.5 minutes of a €120/hour consultant [derived].

**2. "Why €5 a check and not a subscription?"**
> "Consultants screen in bursts, when prospects come in. Paying per check matches that, and our cost per check is well under €5. Packs bring it to €3."
- Packs €5 / €40 / €150 (1 / 10 / 50 credits). SELECT ≈ $0.10 per query [checked in docs]; total "under €1" is an estimate [assumption]. GrantMatcher's consultant plan is €149/month for 25 clients [checked].

**3. "How big is this?"**
> "Business Finland alone gets about 4,900 applications a year and rejects over 2,000. Each one is a go/no-go decision someone made without the numbers. That's one agency in one country."
- Business Finland 2024: 4,947 applications, 2,075 rejected [checked, Results and Impact 2024]. ~10,000–15,000 checks a year in Finland [derived, assumes 2–3 calls per applicant].

## Creativity / edge (how original is it)

**4. "GrantMatcher already shows past winners and odds."**
> "For EU programmes, yes, and we say so. Its own coverage page says it doesn't cover national calls outside Spain, Portugal, France and Germany, and gives no odds for them. We read Finnish, Swedish and Danish funders live."
- GrantMatcher data-sources page: "Not covered: National and regional schemes in other countries"; national calls "No estimate" [checked]. Our sources: Business Finland, Vinnova, Innovationsfonden, CETP, DUT [checked].

**5. "AllGrants is free and does this too."**
> "AllGrants is free because it feeds its owner's grant-writing team. So do GrantMatcher, Granter and EUnita. We only sell the check, so a consultant can use us without handing the lead to a competitor."
- AllGrants is built by Dealflow's grant team; GrantMatcher "work with our experts"; Granter AI Grant Consultant €1,500/year + success fee; EUnita sells consultancy [all checked].

**6. "Isn't 'past winners' just a list?"**
> "We turn it into advice. For the clean-energy call, every winner like this company joined a research-institute-led consortium after a small national grant, so the card says: don't apply alone, start partner talks now."
- CETP district-heating winners led by NTNU, VTT, Fraunhofer; Utilifeed: Vinnova grant, then CETP partner [checked] (`research/cetp-district-heating-winners.md`).

## Technical execution (does it work, is it solid)

**7. "How do you know the verdict is right? Isn't it an LLM making things up?"**
> "We don't predict wins. Every rule on the card is quoted word for word and checked against the page we fetched; a quote that isn't on the page is dropped. Odds are published numbers with links. If we can't source it, you get your credit back."
- Quote check and refund-on-unverifiable are in the build (`FINAL_PLAN.md` hard rules). Claude never supplies a fact, it only reads what Keenable fetched.

**8. "What happens when a funder changes its page, or a source is wrong?"**
> "We read the page live on every check, so changes show up. And sources are wrong more often than you'd think: the EIC's own winners PDF lists the same wrong website for four companies, and the CETP site has a wrong year on its 2025 call. We cross-check and show the link."
- EIC PDF: four rows with `www.consumers-protection.org` [checked]; CETP 2025 page "11 June 2026" vs three sources saying 11 June 2025 [checked].

**9. "Why is the EIC odds figure for the whole Accelerator, not the Smart Cities challenge?"**
> "Because the challenge is new for 2027, so it has no past round. We label it as the whole Accelerator's last round, 35 of 453, rather than invent a challenge-specific number."
- EIC news 16 Nov 2026: 453 → 88 → 35 [checked]; the Smart Cities challenge is in the 2027 Work Programme [checked].

## CREEM + Keenable integration (are both central)

**10. "Why Keenable and not a scraper or Google?"**
> "Funders publish rules in JavaScript portals, PDFs and Finnish press releases. Keenable read all of those today: all 35 EIC winners from a PDF in seconds, and a 101-page call text in one fetch. Without it there's no card."
- EIC winners PDF, EIC Work Programme (513k characters), CETP call text (101 pages) all read with Keenable fetch [checked]. Alex: 11 winner sites in 6.4 s; SELECT 10 of 11 in 26 s for $0.10 [checked].

**11. "What does CREEM actually do here, beyond a checkout?"**
> "CREEM holds the credit balance. Buying a pack credits it, each verdict debits one, and an unverifiable verdict is reversed, all with idempotency keys so a double click never charges twice. The usage page is CREEM's own ledger."
- CREEM Customer Credits API: credit / debit / reverse / entries [checked in docs] (`research/track-b-cheatsheet.md`).

**12. "What's next?"**
> "More national funders (each one is a few pages Keenable can read), AI agents buying checks through CREEM's Agentic Marketplace, and Time Machine to show how a call's rules changed since last year."
- Agentic Marketplace is invitation-only [checked in docs]; Time Machine needs enabling [checked: 403 for our key].

---

## Evidence: backtests and audits (Alex, 3 December, about 15:00)

All re-runnable; reports in `research/`. Say the numbers as written.

**"How do you know it works?"** ~15 s
> "We backtested it with Keenable Time Machine, reading the web as it was before each decision. Before each of the last 9 EIC and DUT rounds, the odds our card would have shown were on average 2.3 points from what actually happened. On this autumn's EIC Accelerator, checked as of April, the card never blocked a winner and stopped most companies that couldn't qualify."
- Odds: 9 rounds, mean gap **2.3 pts**, largest 4.4 (`backtest-odds.md`).
- EIC as of 15 Apr 2026: **0 of 28 winners blocked**; **9 of 13 companies that couldn't qualify blocked** (Nokia, Fortum, Kone, Neste, Wärtsilä, Vestas, Accenture: not SMEs; Form Energy, Redwood: US). The 4 misses had websites that didn't state size or country (`backtest-eic-2026.md`).
- No leak: all 45 pages read were Time Machine copies captured on or before 13 Apr 2026.

**"What about companies that applied and lost?"** ~15 s
> "Rejected applicants aren't published, but EIC 'Seal of Excellence' companies are: they applied, passed the jury's bar and weren't funded. The card treats them exactly like the winners, eligible with these odds. That's on purpose: it screens out the hopeless and shows the real odds. It doesn't pretend to predict the jury."
- 8 Seal of Excellence companies, 0 blocked, same profile as winners (`backtest-seal.md`).

**"Isn't it just an LLM guessing?"** ~10 s
> "Every quote is checked word for word against the funder's page: 33 of 33. An independent model agrees with 94% of our rule calls, and the same check gives the same answer every time we run it."
- Quotes **33/33**; independent Opus judge agrees with **31/33** (the card uses Sonnet) (`audit-rules.md`). Same recommendation in 3 of 3 runs for **6 of 6** pairs (`consistency.md`).

**"Why is almost everything 'unclear'?"** ~10 s
> "Websites don't say headcount or TRL. Each unclear rule is a fact to confirm, with the question to ask, or a condition to arrange. The badge says 'Eligible if 3 facts check out', and the consultant's first call settles it live on the card."

Don't say: "it predicts winners"; "we tested losers" without saying they're Seal of Excellence near misses.

## Don't say

- "Nobody shows past winners" (GrantMatcher does, for EU programmes).
- "44% of applicants find costs disproportionate" (unconfirmed). Use "32% find Horizon Europe more burdensome than Horizon 2020" only if needed, and say it's from the Commission's interim evaluation as reported by upsmart.digital [unverified].
- "We predict your chance of winning." We show published past-round numbers.
- "GrantMatcher doesn't cover CETP." Unverified; say "national calls".
