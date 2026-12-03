# Consistency: the same verdict, run again

Run 2026-12-03 12:41 UTC with `scripts/consistency.ts`: 6 company + call pairs, 3 live runs each (claude-sonnet-5-5 through the Claude Code CLI; the same pages each time).

- **Recommendation identical in all runs:** 6 of 6 pairs.
- **Rules quoted in more than one run with the same status every time:** 34 of 37.

| Company | Call | Recommendations | All the same | Same rule, same status | Rules per run |
|---|---|---|---|---|---|
| kokorosf.github.io | eic-challenge-smart-cities | apply_with_fixes · apply_with_fixes · apply_with_fixes | yes | 5 of 5 | 5 · 5 · 6 |
| kokorosf.github.io | cetp | dont_apply · dont_apply · dont_apply | yes | 4 of 5 | 7 · 6 · 6 |
| kokorosf.github.io | dut | dont_apply · dont_apply · dont_apply | yes | 6 of 7 | 7 · 7 · 7 |
| kokorosf.github.io | bf-sprint-grant | apply_with_fixes · apply_with_fixes · apply_with_fixes | yes | 7 of 7 | 7 · 7 · 7 |
| polarnightenergy.com | eic-accelerator | apply_with_fixes · apply_with_fixes · apply_with_fixes | yes | 6 of 7 | 6 · 7 · 7 |
| polarnightenergy.com | cetp | dont_apply · dont_apply · dont_apply | yes | 6 of 6 | 6 · 6 · 6 |
