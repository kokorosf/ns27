# Gaps in `lib/data/live/known-calls.ts` (for Alex)

Written 3 December 2026, about 11:55, from `research/call-catalogue.md`. Two calls are missing (`bf-sprint-grant`, `if26-sme`) and two existing entries have small fact errors. Every URL below was read with Keenable today.

## 1. Paste-ready entries (same `KnownCall` shape)

```ts
  {
    id: "bf-sprint-grant",
    title: "Sprint Grant for small companies seeking rapid international growth",
    funder: "Business Finland",
    url: "https://businessfinland.fi/en/services/funding/calls/2026/ongoing-sprint-grant-funding",
    deadline: null, // continuous call since 1 September 2026
    amountEur: 100_000, // 75% of a €100,000–133,334 project, so €75,000–100,000
    summary:
      "De minimis grant of €75k–100k for small Finnish companies validating an innovative solution's technical feasibility, customer need and market potential for rapid international growth.",
    rulesUrls: ["https://businessfinland.fi/en/services/funding/calls/2026/ongoing-sprint-grant-funding"],
    resultsUrls: [
      "https://businessfinland.fi/ajankohtaista/uutiset/2026/tutkimus--ja-kehitystoiminnan-rahoituksen-kysynta-on-ennatysvilkasta",
      "https://businessfinland.fi/contentassets/107edd5cb230481f88afb67124d0bee9/tulokset-ja-vaikutukset-2024-en---results-and-impact.pdf",
    ],
    winnersUrls: [
      "https://businessfinland.fi/en/services/Advice-and-market-information/data-bank/cases/2025/energy-stored-in-sand-polar-night-energy-builds-the-future",
    ],
    roundLabel: "Business Finland R&D funding overall (no per-call figures published)",
    roundYear: 2026,
    note: "Continuous call. Register in My Business Finland and meet a Business Finland expert before applying.",
  },
  {
    id: "if26-sme",
    title: "Innovation Fund SME call 2026 (IF26)",
    funder: "European Commission (DG CLIMA / CINEA)",
    url: "https://climate.ec.europa.eu/areas-action/eu-funding-climate-action/innovation-fund/calls-proposals/if26-sme-call_en",
    deadline: null, // "End of March 2027" (first round) and end of September 2027; exact dates not published yet
    amountEur: null, // no per-applicant maximum stated; projects have €2.5M–20M capex
    summary:
      "First Innovation Fund call only for SMEs: €200M for small-scale projects deploying low-carbon technology, with capital expenditure of €2.5M–20M.",
    rulesUrls: [
      "https://climate.ec.europa.eu/areas-action/eu-funding-climate-action/innovation-fund/calls-proposals/if26-sme-call_en",
      "https://transition-pathways.europa.eu/adv-man/news/smes-can-start-preparing-first-innovation-fund-call-reserved-them",
    ],
    resultsUrls: [], // first edition: no past rounds
    winnersUrls: [],
    roundLabel: null,
    roundYear: null,
    note: "Published 3 December 2026. Two rounds: deadlines at the end of March 2027 and the end of September 2027. First edition, so no past odds or winners.",
  },
```

## 2. Exact rule quotes (read today)

**`bf-sprint-grant`** (from the call page):
- "Companies can apply for funding for a project with an estimated cost of 100,000–133,334 euros. The Funding Agency's funding covers 75% of the project's eligible costs, meaning that a company can apply for funding of 75,000–100,000 euros."
- "A “small company” refers to a small enterprise as defined by the EU, which employs fewer than 50 people and has an annual turnover or balance sheet total not exceeding 10 million euros."
- "The applicant must have at least 50,000 euros of equity financing on its balance sheet."
- "At least one person from the team must work full-time in the applicant company."
- "Seventy percent of the funding is paid in advance if the beneficiary is less than five years old and there are no companies within the same group that are at least five years old."
- "This funding is suitable for small companies of all ages, but for companies that were registered 5 or more years ago, the requirement is that they aim to achieve a significant change of direction in their business based on a new innovation."

**`if26-sme`** (from the climate.ec.europa.eu page unless noted):
- "The call will support SMEs running “small-scale projects” with capital expenditures between €2.5 million and €20 million."
- "If you apply as a consortium, all consortium members have to be SMEs."
- "The total budget is planned to be €200 million."
- SME table: Medium-sized "< 250" staff, turnover "≤ €50 million" OR balance sheet "≤ €43 million".
- (transition-pathways news) "There will be two application rounds, with deadlines at the end of March 2027 and the end of September 2027".

## 3. Odds and winners sources

- **Sprint:** no per-call statistics. Use Business Finland overall, labelled as such: "Noin 60 % yritysten rahoitushakemuksista on johtanut myönteiseen rahoituspäätökseen alkuvuonna" (about 60% of companies' applications got a positive decision in H1 2026; news 22 June 2026); 2024: "4947 applications • 2075 rejected applications… 3318 funded projects" (Results and Impact 2024 PDF). Winners: no public per-call list. Polar Night Energy's Business Finland case page says it began with Tempo funding, an earlier early-stage grant (calling Sprint its successor is our inference). The full Business Finland funding database (XLS/CSV export) is at https://tietopankki.businessfinland.fi/anonymous/extensions/projectfunding/projectfunding.html, but Keenable can't read the app.
- **IF26 SME:** first edition, so no odds or winners. The card should say "not published (first edition)". Context only: the Innovation Fund "has so far committed more than EUR 18 billion to around 380 projects" (transition-pathways news).

## 4. Fixes to existing entries

- **`cetp` note:** "The call has opened every June" is wrong. Pre-proposals opened 14 Sep 2022, 20 Sep 2023, 19 Sep 2024, 11 Jun 2025, 8 Jun 2026 (sources in `research/cetp-district-heating-winners.md`). Suggested: *"The 2026 call closed on 8 October 2026. It opens every year; since 2025 in June, so expect the next one around June 2027."*
- **`dut`:** DUT Call 2026 pre-proposals closed **17 November 2026, 13:00 CET**; full proposals (invited only) 15 April 2027 (https://dutpartnership.eu/calls/dut-call-2026). Suggested `note`: *"The 2026 call closed to new applicants on 17 November 2026; expect the next one around September 2027."*
- **`eic-challenge-smart-cities` / `eic-accelerator`:** `deadline: "2027-01-20"` is the stated cut-off, but a new applicant can't reach it (short-proposal batches start the first week of each month, with results in 4–6 weeks, per the EIC news of 16 November). If the card shows an effective deadline, it is 17 March 2027 [derived].
