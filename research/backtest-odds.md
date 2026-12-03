# Backtest, part 1: do the odds we show hold up?

Run 2026-12-03 11:18 UTC with `scripts/backtest-odds.ts`. "Shown before" is what our card would have displayed when a company considered the round: the previous round's published funnel (funded ÷ applications). "Actual" is that round's own result, published later. Counts collected with Keenable SELECT, then each one checked against the funder's page with Keenable fetch. "Time Machine" says whether Keenable had captured the previous round's page before this round's deadline.

| Programme | Round | Shown before | Actual | Difference | Counts | Time Machine copy before the deadline |
|---|---|---|---|---|---|---|
| EIC Accelerator | June 2023 | 9.3% (March 2023: 51 of 551) | 7.3% (47 of 648) | -2.0 pts | both counts on the official pages | no copy from before the deadline |
| EIC Accelerator | November 2023 | 7.3% (June 2023: 47 of 648) | 3.9% (42 of 1083) | -3.4 pts | both counts on the official pages | no copy from before the deadline |
| EIC Accelerator | March 2024 | 3.9% (November 2023: 42 of 1083) | 7.0% (68 of 969) | +3.1 pts | both counts on the official pages | no copy from before the deadline |
| EIC Accelerator | October 2024 | 7.0% (March 2024: 68 of 969) | 5.9% (71 of 1211) | -1.2 pts | both counts on the official pages | yes, captured 2024-08-12 |
| EIC Accelerator | October 2025 | 5.9% (October 2024: 71 of 1211) | 6.6% (61 of 923) | +0.7 pts | both counts on the official pages | yes, captured 2025-03-24 |
| EIC Accelerator | May–July 2026 | 6.6% (October 2025: 61 of 923) | 7.7% (35 of 453) | +1.1 pts | both counts on the official pages | yes, captured 2026-04-04 |
| DUT | Call 2023 | 25.5% (Call 2022: 48 of 188) | 23.0% (42 of 183) | -2.6 pts | both counts on the official pages | no copy from before the deadline |
| DUT | Call 2024 | 23.0% (Call 2023: 42 of 183) | 18.5% (47 of 254) | -4.4 pts | both counts on the official pages | no copy from before the deadline |
| DUT | Call 2025 | 18.5% (Call 2024: 47 of 254) | 16.0% (39 of 244) | -2.5 pts | both counts on the official pages | yes, captured 2025-09-09 |

**Across 9 rounds, the odds shown before the round were on average 2.3 percentage points from the actual result (largest gap 4.4).**

What this shows: the base rate a consultant sees before applying is the right order of magnitude (EIC 4–9%, DUT 16–26%), not a guess. What it doesn't show: any one company's chances. The card says "past-round base rate, not a prediction".

Why the applications count matters: a funnel that starts at the jury interview would have shown 16–50% for the EIC; the real rate was 4–8%. The verdict shows no odds when the applications count can't be confirmed.

Not comparable: EIC March 2025 and January–March 2026 (no application count published); CETP before 2025 (no funnel published).
