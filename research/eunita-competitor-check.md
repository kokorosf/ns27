# Competitor check: EUnita Funding Matcher

Checked 3 December 2026 on https://www.eunita.eu, on a free account. The question: does EUnita already show what our verdict card is built around (past winners, odds, effort, value per hour)?

**Short answer: no.** EUnita checks eligibility and judges "subject fit". It shows no past winners, no effort in hours and no ranking by value. The only past-round numbers are raw selection counts on one call's page, and the Matcher report does not use them.

## What we tested

- **Matcher report** (`/matcher`) for a made-up company: *TestCo Storage Oy*, a Finnish SME (Oy) building battery energy storage software, TRL 5, about €500,000 sought, no prior EU funding. Every field was filled in by hand: no website auto-fill and no contact details. The report used the free plan's one report a month.
- **One open-call analysis** (`/open-calls/eic-accelerator-2027-challenge-cities`): the EIC Accelerator Challenge 2027, Climate-Neutral and Smart Cities. The report also ranked this call first.

## Against our verdict card

| Our feature | Matcher report | Open-call analysis page |
|---|---|---|
| **Past winners / funded projects** | No | No. No winners or funded projects are named. |
| **Applicant counts or success rate, sourced** | No. It says no score is a chance of being funded. | **Yes, raw counts, sourced.** Under "Risks to weigh → Selectivity": 35 selected from 453 full applications and 88 interviews (round published 16 Nov 2026); 38 selected after 87 interviews (June 2026). The source is the EIC news items of 15 June and 16 Nov 2026. No percentage is given, and the page calls these "not an indication of any company's chance". |
| **Effort / hours to apply** | No. It asks how long *you* need to prepare (we chose "About a month") and checks that against deadlines. | **Label only:** "Effort: Very high" in Call facts. No hours. The "How to win" section advises filing the short proposal at least 10 weeks before the full-proposal cut-off. |
| **Ranking by value (funding per hour of work)** | No. It ranks by a "Subject fit" score (4/5, 3/5, 3/5). | No. The call list sorts by "Best match". |
| **Eligibility rules quoted from the funder** | No. The rules are EUnita's own wording, marked "(met)" or "(to confirm)", with no page references. It says it is built from "EUnita's summaries of the official call documents". | **Mostly cited.** Each rule names a Work Programme page, e.g. "(Work Programme 2027, p. 73)". A few lines are direct quotes and most are paraphrases. EUnita's own inferences are labelled "(Derived estimate)". |

## Other facts

- **Calls returned:** 114 open or upcoming calls checked, 37 excluded by fixed rules, and 3 of the remaining 77 assessed in detail: EIC Accelerator Challenge Smart Cities (4/5), O-CEI 2nd Open Call (3/5) and Women TechEU 2 (3/5).
- **How it works,** per the report: fixed rules check formal eligibility, then an AI judges fit and checks the organisation against public sources, with a second review. For our made-up company it said it could not confirm the organisation from public sources, so the analysis relies on the answers given.
- **Coverage:** Horizon Europe (EIC, cluster calls and cascade sub-grant calls), Digital Europe, EIT Urban Mobility, and Romanian national and regional programmes. EU and associated countries, with a Romanian focus (the company is Romanian). The home page says 111 open and upcoming calls analysed and 231 calls tracked. Searching for "energy storage" found 0 calls, and "energy" found 15.
- **Price:** the free plan gives 1 Matcher report a month. Paid plans are €35, €100 and €249 a month (5, 25 and 100 reports). Credit packs work out at €5.00, €4.00 and €3.78 per report. **All paid options are marked "Available soon"**, so none can be bought yet. The report itself shows no credit counter. Partner contacts on a call need a paid plan's "partner unlock".
- **Signup** needs a full name, an email address, a 12-character password, acceptance of the terms, a 16+ age confirmation and email confirmation before the Matcher runs.

## What it means for us

- **Our pitch still holds:** "Eligibility tells you if you can apply. Past winners tell you if you should." EUnita stops at "can you apply".
- **The closest overlap is selection counts on the call page.** They are sourced and honestly framed, but they are not in the Matcher, not turned into odds and not combined with effort. Our odds × amount ÷ effort hours number is still unclaimed.
- **Per-report pricing is not unique:** EUnita lists about €4–5 per report, close to our €5 check. What makes us different is the content of the check (winners, odds, hours, quoted rules with links), not the per-check pricing model.
- **The bar to match:** EUnita cites rules page by page, labels its own estimates and says plainly when it couldn't verify the company. Our "every claim carries a source URL, else `unclear`" rule meets that bar, and the demo should show it.

## Screenshots

In [`eunita-check/`](eunita-check/):

- `01-open-calls-search-energy.png`: call list filtered to "energy", 15 calls
- `02-open-call-eic-smart-cities-fullpage.png`: the full open-call analysis page
- `03-pricing.png`: plans and credit packs
- `11` to `17-matcher-report-part1…7.jpg`: the full Matcher report, with all three assessments and "How this report is made" expanded
- `18-saved-reports.jpg`: the saved report in the account
