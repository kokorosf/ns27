# Koko's ideas: what the EUnita check taught us

Written 3 December 2026, after a hands-on check of EUnita's Funding Matcher. The evidence is in `research/eunita-competitor-check.md`, with screenshots in `research/eunita-check/`. The wider competitor comparison (GrantMatcher, Granter and others) is in `oliverplan.md`; this file sets that aside and lists the product ideas the check suggests.

## What we did

- Created a free EUnita account and ran the Matcher on a made-up company: **TestCo Storage Oy**, a Finnish SME building battery energy storage software, TRL 5, about €500,000 sought.
- Opened one open-call analysis: the **EIC Accelerator Challenge 2027, Climate-Neutral and Smart Cities**. The Matcher also ranked it first, with a fit of 4/5.
- Checked each of our card's features against what EUnita shows (see "Answers in one line").

## Answers in one line

| Our feature | EUnita |
|---|---|
| Past winners | **Not shown** in the report or on the call page |
| Odds / applicant counts | **Raw counts only**, on the call page (453 full applications → 88 interviews → 35 selected), with a source but no rate. Not in the Matcher. |
| Effort in hours | **No.** Only an "Effort: Very high" label. |
| Ranking by value (€ per hour) | **No.** It ranks by "subject fit" (4/5, 3/5). |
| Rules quoted from the funder | **Call page:** cited by Work Programme page, mostly paraphrased. **Report:** EUnita's own wording, with no citations. |
| Price | Free plan gives 1 report a month. Packs work out at €3.78–5 per report, **but nothing paid can be bought yet**. |

## Ideas

### 1. Turn the counts EUnita shows into odds, with the funnel visible

EUnita prints 453 → 88 → 35 and stops there. Our card does the division and shows each stage with its source link: full proposal → interview (19%), interview → selected (40%), overall 7.7%. Showing the funnel stages tells a consultant *where* applicants fail, which a single percentage hides. If a stage has no published number, mark it `unclear` and don't invent one.

### 2. Get effort hours from the "documents to prepare" list

EUnita's call page already lists the inputs we need: a 12-page short-proposal Part B, a 10-slide deck, a 3-minute video, a 20-page full Part B, a cap table, an IP strategy, a 10-page implementation plan and a lump-sum budget table. Give each document type an hours rate (per page, per annex, per video), add a multiplier when a consortium is required, and the card shows **estimated hours with the working visible**. Nobody we checked does this. It's also a good fit for Keenable SELECT: one row per document, each with its source page.

### 3. Rank the free list by € per hour, not by fit

EUnita's free result is "3 calls worth checking", sorted by fit. Ours could sort the same list by amount × odds ÷ hours, with fit as a filter instead of the sort key. With a different sort key, the top call can change: a small grant with a light application can beat a large grant with a long, selective process. If our numbers produce that kind of reordering, it's a good demo moment. (We haven't measured the application effort for EUnita's three calls yet.)

### 4. Use the effective deadline, not the stated one

EUnita works out that a new applicant can't realistically make the 20 January EIC cut-off: the short proposal has to go in about 10 weeks earlier, so 17 March is the first cut-off they can plan for. Our card should show the **effective deadline** next to the stated one, and the hours estimate should be checked against it. "48 days left" is misleading when the real gate has already passed.

### 5. Copy EUnita's honesty labels, then go one step further

Patterns worth copying: "(Derived estimate)" on anything inferred, "(to confirm)" on rules it couldn't check, and "We could not confirm your organisation from public sources". These match our pass / fail / unclear rule. The step further: **we refund the credit when a verdict can't be verified**. EUnita uses up your report either way. Put "unverifiable → credit back" on the pricing card.

### 6. Show the matching funnel in the free result

EUnita's line "114 checked, 37 excluded by rules, 3 assessed" builds trust in one sentence. Our free list should open the same way, with our own numbers, so the user sees the search was thorough before paying for a verdict.

### 7. Compete where EUnita is thin: Nordic and national calls

EUnita's 111 calls lean towards EU-wide and Romanian programmes. Its search for "energy storage" found **0 calls**, even though our company is a battery-storage company. For a Finnish cleantech SME it only found EU-level calls. That fits the gap Oliver found in GrantMatcher's coverage. Our demo company should be Finnish, and our strongest card should be a Business Finland or Nordic call, where EUnita has nothing to show.

### 8. Don't compete on price or on depth of EU analysis

EUnita's EIC page is long and careful (10 sections, page-level citations), and its packs cost €3.78–5 per report, about the same as our €5 check. We won't win on price or on writing a longer summary. We win on **content no one shows**: winners, odds, hours, € per hour, and checks that an agent can buy.

### 9. Fewer steps before the first result

Before a single report, EUnita requires a name, a 12-character password, the terms and an age box, email confirmation and a 5-step form. Our free list asks for a website URL only. A first verdict credit could come from CREEM test checkout without the multi-step onboarding. Say "one URL to a result" in the pitch.

### 10. A side-by-side demo moment

Same company, same call: EUnita gives "Worth checking 4/5 subject fit". Our card gives odds from the sourced funnel, estimated hours, € per hour, last round's winners and an effective deadline. A two-panel slide makes the difference clear in 10 seconds. It needs only screenshots we already have (`research/eunita-check/11-matcher-report-part1.jpg`).

## Open questions for the team

- Does the hours model (idea 2) fit in today's build, or does it go on the "next steps" slide?
- Do we rank the free list by € per hour (idea 3), even though odds are sometimes `unclear`? A possible fallback is to rank by amount ÷ hours and mark it as such.
- Is the EIC Smart Cities call our demo call, or do we stay with a Business Finland call to stress idea 7?
