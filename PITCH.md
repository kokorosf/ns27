# Pitch: 1:30 pitch + demo, then 1:30 Q&A

One person speaks, one drives the laptop. The speaker never waits for the screen: every line is said **while** the driver clicks. About 190 spoken words: a calm 138 words a minute, with about 5 seconds of slack. If a line runs long, drop the last sentence of the 0:37 row first.

Every number below is what the app shows in offline mode (`DEMO_OFFLINE=1`), checked in a timed rehearsal on 3 December (Koko). If the cache is rebuilt, recheck the numbers in **bold**.

## The script

| Time | Driver does | Speaker says |
|---|---|---|
| **0:00** | Front page, URL already typed in the box | "Grant consultants screen every startup that calls them: half an hour free, or a pre-study sold for €490 to €990. Usually the answer is 'don't apply'. We do it in about a minute, with sources." |
| **0:15** | Click **Check grants**. The list opens instantly | "Paste a website. Keenable reads it and the funders' own pages. **37 calls checked, 33 ruled out by their own rules, 4 fit.** The list is free." |
| **0:27** | Open **EIC Smart Cities** → **Unlock for 1 credit**. The card opens | "A verdict is one credit: €5, or €3 in packs. CREEM holds the balance, and that was a live debit. No source, credit back." |
| **0:37** | Point at the rules, then the deadlines, then the odds | "Every rule is quoted from the funder and checked against the page. Deadline **20 January**, but effectively **17 March**: a short proposal needs a GO first. Last round **453 applied, 35 funded**. About **€2,100 per hour of writing**." |
| **0:54** | Under the rules, click **Yes, measured in the pilots** → **Yes, a letter of intent is in hand** → **No**. The badge turns to **"Eligible: every rule checked passes"** | "What the website can't settle becomes a question for the client's first call. Answer it, and the verdict updates." |
| **1:03** | Scroll to **Winners like you** and **Past winners, from their own sites (28)** | "Eligibility tells you if you can apply. Past winners tell you if you should. Backtested with Keenable Time Machine: no winner blocked, 9 of 13 ineligible companies stopped." |
| **1:15** | Click **Credits** in the header: usage page, read live from CREEM's ledger | "Every grant tool feeds its owner's consultancy. We sell only the check, so consultants can use us without feeding a competitor." |
| **1:25** | Stop | Slack: about 5 seconds. |

Say the pitch line, "Eligibility tells you if you can apply. Past winners tell you if you should.", exactly once, at 1:03. It's the bridge from the card to the proof.

## Why the purchase happens before the pitch

In the rehearsal, **Buy → CREEM checkout → back to an open card took about 60 seconds** at a careful pace, 25–30 at best with autofill. That's a third of the slot spent typing a test card. So:

- **Before going on stage**, buy 10 credits with the CREEM test card. On stage the balance shows 10, and the unlock is a real CREEM debit (10 → 9).
- On stage, say what happened: "that click was a live debit". The usage page then shows CREEM's own ledger: the pack, the debit, and any refund from rehearsal.
- **The full purchase goes in the 2-minute video** (Task C6), where there's time: 402 → "Buy 10 credits (€40) and unlock" → CREEM test checkout → back to the open card.
- If a judge asks to see the checkout, it takes 5 seconds to open it from the **Credits** page and show the test-mode banner. Don't finish paying on stage.

## What each line earns (20 points each)

| Criterion | Where the script earns it |
|---|---|
| **Technical execution** | Instant scan with real counts, rules quoted and checked against the page, effective deadline worked out, the verdict recomputing live from the client's answers |
| **CREEM + Keenable** | Keenable: reading the company's site and the funders' pages (0:15), Time Machine backtest (1:03), SELECT winners table (1:03). CREEM: balance, live debit, refund promise (0:27), its ledger on screen (1:15) |
| **Business logic** | Who pays and why (0:00: €490–990 pre-study, unpaid screening), the price (0:27: €5, €3 in packs), the neutrality wedge (1:15) |
| **Creativity** | Effective deadline and € per hour (0:37), client questions that change the verdict (0:54), past winners as a "should you" signal (1:03) |
| **Demo** | It runs, end to end, on screen, in under 90 seconds |

## Stage checklist

**30 minutes before**
- [ ] Start the app with `DEMO_OFFLINE=1` and a fresh wallet: Oliver's `deploy/local-demo.sh` (production build, no dev badge), or `DEMO_USER_ID=<new id>` on a dev server. A production build matters: in dev mode each page compiles the first time it's opened, and the call page took **6 seconds** in rehearsal.
- [ ] `APP_URL` matches the port the app runs on, or CREEM's return goes nowhere.
- [ ] After the pre-purchase, open `/credits` and check the usage list shows the pack as a CREEM entry. Then "that was a live debit" is true on stage: offline mode replays the scan and the verdict from the cache, but the debit still goes to CREEM while it can be reached.
- [ ] Buy 10 credits with the test card `4111 1111 1111 1111` (any future date, any CVC). The header should say **Credits: 10**.
- [ ] Open every page once to warm it: front page, a scan, the EIC Smart Cities page, `/credits`. Then go back to the front page.
- [ ] Browser zoom 125–150% for the projector. Close other tabs. Turn off notifications.

**Right before**
- [ ] Front page open, **Kaukovahti URL typed in the box**. Wait until the header shows "Credits: 10" before typing. Text typed before the page has fully loaded is ignored, and **Check grants** stays grey (this happened in rehearsal).
- [ ] Don't unlock EIC Smart Cities before the pitch, or the "live debit" moment is gone. The other three calls can be unlocked in rehearsal.

**If something breaks on stage**
- Wifi down: `DEMO_OFFLINE=1` serves the scan and the verdicts from the cache, and unlocks keep working when CREEM can't be reached (offline ledger, `ebc653a`).
- A page hangs: say "it reads the funder's page live", and go to the next line. The usage page (1:15) works on its own.
- Never stage a fake failure, and never claim a number that isn't on the screen.

## Q&A (1:30): the most likely questions

The full set of ready answers, with sources, is in [`research/judge-qa.md`](research/judge-qa.md), grouped by the five criteria. These five come from today's demo and aren't in that file:

**"You bought the credits before the demo. Does the checkout work?"** ~10 s
> "Yes. It's CREEM's hosted checkout in test mode: 402, buy a pack, pay, and you land back on the call with the verdict open. It's in our video, and we can open it now. We skipped the typing to save you thirty seconds."
- Tested end to end on 3 December: 0 → 10 → 9 credits, one debit, nothing doubled (issue #4).

**"How long does a live verdict take?"** ~10 s
> "About a minute end to end the first time: the scan takes around thirty seconds, and a verdict twenty to forty-five, because it reads the funder's pages and checks every quote. What you saw on stage was a cached run of that same pipeline, so it fits in ninety seconds."
- Live runs on 3 December: 20–45 s per verdict (`npm run cache:demo` log). Offline replay is instant.

**"Is Kaukovahti real?"** ~5 s
> "No, it's a fictional sample company we made for the demo, so we didn't use a real company's data without consent. The page says so."
- https://kokorosf.github.io/kaukovahti/ (the banner and footer say it's fictional). The company-register and financials feature was cut for the same reason (`FINAL_PLAN.md` decision 5).

**"What stops the client-answer feature from just telling people what they want?"** ~10 s
> "The answer only settles the rule it's attached to, using the funder's own threshold. A wrong answer is the client's claim, and the card shows what the verdict was before the answers."
- The card shows "Before the answers: …" and a **Clear answers** link. The thresholds come from the quoted rule (`rule.ask`).

**"Can an AI agent use this?"** ~10 s
> "Yes. There's an MCP server with five tools: find calls, get a verdict, buy credits, watch a call, get the balance. An agent pays with the same CREEM credits."
- `/api/mcp`: `find_calls`, `get_verdict` (1 credit), `buy_credits`, `watch_call`, `get_balance` (README).

## Don't say

- "We predict who wins." We show published past-round numbers and rules.
- "Nobody shows past winners." GrantMatcher does for EU programmes. Say "national calls" and "how winners like you got in".
- "GrantMatcher doesn't cover CETP." Unverified.
- Any number that isn't on the screen or in `research/judge-qa.md`.
