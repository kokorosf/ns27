# Backtest: EIC Accelerator, as of 2026-04-15

Every page read with Keenable Time Machine as captured on that date. Positives: winners announced 16 November 2026.
Negatives: companies that should not qualify (losing applicants are not published).

| Company | Group | Verdict | Pass / fail / unclear | Deciding rule | Odds shown | Time |
|---|---|---|---|---|---|---|
| Carbonaide (FI) | winner | APPLY WITH FIXES | 1 / 0 / 5 | unclear: Applicant must be a start-up or SME (small mid-caps investment only) | 923 → 121 → 61 | 11 s |
| Nordic Salt Cycle (DK) | winner | APPLY WITH FIXES | 1 / 0 / 6 | unclear: Applicant must be a start-up or SME (or small mid-cap, equity only) | 923 → 121 → 61 | 12 s |
| Modvion (SE) | winner | APPLY WITH FIXES | 0 / 0 / 6 | unclear: Applicant must be a start-up, SME or small mid-cap | 923 → 121 → 61 | 10 s |
| Alixlabs (SE) | winner | APPLY WITH FIXES | 3 / 0 / 4 | unclear: Applicant must be a start-up or SME (or small mid-cap) | 923 → 121 → 61 | 10 s |
| Pulsetrain (DE) | winner | APPLY WITH FIXES | 0 / 0 / 7 | unclear: Applicant must be a start-up or SME (or small mid-cap, equity only) | 923 → 121 → 61 | 11 s |
| Greenlyte (DE) | winner | APPLY WITH FIXES | 3 / 0 / 4 | unclear: Applicant must be a single start-up or SME (or small mid-cap, equity only) | 923 → 121 → 61 | 11 s |
| Matteco (ES) | winner | error: Could not read the company website https://matteco.com/ | | | | 0 s |
| Seamoretech (PT) | winner | APPLY WITH FIXES | 1 / 0 / 6 | unclear: Applicant must be a start-up or SME (or small mid-cap, investment only) | 923 → 121 → 61 | 10 s |
| Back to Battery (NL) | winner | APPLY WITH FIXES | 1 / 0 / 6 | unclear: Applicant must be a single start-up or SME (or small mid-cap) | 923 → 121 → 61 | 11 s |
| Oxyle (CH) | winner | APPLY WITH FIXES | 3 / 0 / 4 | unclear: Innovation must be at TRL 6-8 for grant funding | 923 → 121 → 61 | 11 s |
| Fortum (FI) | should not qualify | DON'T APPLY | 1 / 2 / 3 | fail: Applicant must be a start-up or SME (including spin-outs) | 923 → 121 → 61 | 10 s |
| Wärtsilä (FI) | should not qualify | DON'T APPLY | 0 / 2 / 5 | fail: Applicant must be a start-up, SME or small mid-cap | 923 → 121 → 61 | 10 s |
| Form Energy (US) | should not qualify | DON'T APPLY | 0 / 2 / 4 | fail: Applicant must be established in an EU Member State or Horizon Europe associated country | 923 → 121 → 61 | 17 s |
| Futurice (FI) | should not qualify | APPLY WITH FIXES | 0 / 0 / 7 | unclear: Applicant must be a single start-up or SME (including spin-outs) | 923 → 121 → 61 | 12 s |

**Winners not stopped (apply or apply with fixes): 9 of 9.**
**Should-not-qualify companies stopped (don't apply): 3 of 4.**

## Notes (3 December 2026, about 13:30)

- **Matteco:** Time Machine has no copy of matteco.com from before 15 April 2026, so it was skipped rather than guessed.
- **Futurice** passed the backtest only because its website doesn't state its size, and the backtest skips the company register (today's register data could leak the future). The **live** check reads the Finnish register and public financials and stops it: *"Public financials show 348 employees and revenue of €57.8M for 2025. That is above the SME limits of under 250 staff"* → **DON'T APPLY**.
- **Odds** come from the round before (October 2025 cut-off): 923 full applications → 121 interviews → 61 selected (6.6%), read from the EIC's own pages as they stood in April 2026. The first run showed "121 → 61" because the 923 is on a different page; the verdict now accepts a count from any of the call's results pages and shows no odds at all if the applications count can't be confirmed.
- **Why most winners get "unclear" rules:** company websites rarely state headcount, TRL or EU establishment in so many words. Unclear is the honest answer from that evidence, and it's exactly what a consultant's first call then asks about.
- **Limit:** applicants who lost are not published, so this shows we don't block real winners and do block clearly ineligible companies. It does not show we can predict who wins, and we don't claim to.

Run it again: `npx tsx --env-file=.env.local scripts/backtest.ts` (needs `KEENABLE_API_KEY` with Time Machine enabled).
