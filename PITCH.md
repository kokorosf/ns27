# Pitch: 1:30 pitch + demo, then 1:30 Q&A

**Plan (Oliver, 16:55): live in the video, precomputed on stage.** The 2-minute video is **recorded by Alex on his screen against the hosted demo**, with Time Machine (Carbonaide as of April 2026) running live, waits sped up and labelled (`research/video-script.md`). On stage everything is precomputed: Kaukovahti replays instantly, and each extra feature waits in a preloaded tab (checklist below), so any judge question is one click away. **Kaukovahti shows how it works; Carbonaide shows that it works:** the fictional company carries the full flow, and the real EIC winner appears only in the Time Machine moment. If asked how long it really takes: "Live, about a minute: the video shows it in real time."

One person speaks, one drives the laptop. The speaker never waits for the screen: every line is said **while** the driver clicks. About 204 spoken words: a calm 138 words a minute fills the full 90 seconds, with no slack. **16:50 change (Oliver): a live Keenable Time Machine moment at 1:03** (Carbonaide as the web was in April 2026, before it won the EIC Accelerator). To make room, the pack prices (0:27) and the € per hour sentence (0:37) are no longer spoken: both stay on screen (the credits page at 1:15, the sidebar at 0:37), and they're in `research/judge-qa.md` (#2). If the rehearsal still runs long, drop in this order: "so consultants never feed a competitor" at 1:15, then "We're also built for CREEM's Agentic Marketplace…" at 1:15 (it's in the Q&A too).

Every number below is what the app shows for Kaukovahti, replayed from the demo cache. First checked in a timed rehearsal on 3 December (Koko), then rechecked on the new UI (Swiss Evidence, `main` at `5b26c00`). If the cache is rebuilt, recheck the numbers in **bold**.

The new UI animates: counts tick up, the verdict band wipes in, the rules rise one by one. Each takes about a second. The driver clicks **as the speaker starts** a line, never at the end of one, so nothing is still moving when the speaker points at it.

## The script

| Time | Driver does | Speaker says |
|---|---|---|
| **0:00** | Front page, URL already typed in the box | "Grant consultants screen every startup that calls them: half an hour free, or a pre-study sold for €490 to €990. Usually the answer is 'don't apply'. We do it in about a minute, with sources." |
| **0:15** | Click **Check grants**. Kaukovahti's company page opens: "**4 calls fit**" counts up and the calls rise in | "Paste a website. Keenable reads it and the funders' own pages. **37 calls checked, 33 ruled out by their own rules, 4 fit.** The list is free." |
| **0:27** | Open **EIC Smart Cities** → **Unlock for 1 credit** (bottom of the locked card). The verdict band wipes in: **"Eligible if 3 facts check out"** | "A verdict is one credit. CREEM holds the balance, and that was a live debit. No source, credit back." |
| **0:37** | Point at the rules, then the sidebar (**€2,146** per hour, **17 Mar 2027** effective, **20 Jan 2027** struck through), then scroll to **Odds last round** (453 / 88 / 35) | "Every rule is quoted from the funder and checked against the page. Deadline **20 January**, but effectively **17 March**: a short proposal needs a GO first. Last round **453 applied, 35 funded**." |
| **0:54** | Under the rules, click **Yes, measured in the pilots** → **Yes, a letter of intent is in hand** → **No**. Scroll back up: the band is now teal, **"Eligible: every rule checked passes"** | "What the website can't settle becomes a question for the client's first call. Answer it, and the verdict updates." |
| **1:03** | Scroll to **Winners like you** (leave the past-winners table closed). Then switch to the **second tab**, preloaded (see the checklist): Carbonaide under the banner **Time Machine · as of 15 Apr 2026**. Point at the banner, then at the **EIC Accelerator** row with deadline **6 May 2026** (the title varies, e.g. "European Innovation Council (EIC): EIC Accelerator") | "Eligibility tells you if you can apply. Past winners tell you if you should. And Keenable Time Machine tests it: this is Carbonaide as the web was in April. We listed the EIC Accelerator. In November, Carbonaide won it." |
| **1:15** | Click the dark **CREEM credits** pill in the header (either tab: one wallet): packs (€5 / €40 / €150), then the usage list from CREEM's ledger | "That's CREEM's own ledger. We're also built for CREEM's Agentic Marketplace, where agents buy credits. And we sell only the check, so consultants never feed a competitor." |
| **1:30** | Stop | No slack left: see the timing note above. |

Say the pitch line, "Eligibility tells you if you can apply. Past winners tell you if you should.", exactly once, at 1:03. It's the bridge from the card to the proof.

## Why the purchase happens before the pitch

In the rehearsal, **Buy → CREEM checkout → back to an open card took about 60 seconds** at a careful pace, 25–30 at best with autofill. That's a third of the slot spent typing a test card. So:

- **Before going on stage**, buy 10 credits with the CREEM test card. On stage the pill shows the balance, 10 on a fresh wallet. The current pitch wallet `pitch-1611` shows **9**, because a call was unlocked in rehearsal: that's fine. The unlock is a real CREEM debit of one credit (e.g. 9 → 8).
- On stage, say what happened: "that click was a live debit". The usage page then shows CREEM's own ledger: the pack, the debit, and any refund from rehearsal.
- **The full purchase goes in the 2-minute video** (Task C6), where there's time: 402 → "Buy 10 credits (€40) and unlock" → CREEM test checkout → back to the open card.
- If a judge asks to see the checkout, it takes 5 seconds to open it from the **Credits** page and show the test-mode banner. Don't finish paying on stage.

## What each line earns (20 points each)

| Criterion | Where the script earns it |
|---|---|
| **Technical execution** | Instant scan with real counts, rules quoted and checked against the page, effective deadline worked out, the verdict recomputing live from the client's answers |
| **CREEM + Keenable** | Keenable: reading the company's site and the funders' pages (0:15), Time Machine, live: Carbonaide as of April 2026 → the EIC Accelerator it won (1:03), SELECT winners table (1:03). CREEM: balance, live debit, refund promise (0:27), its ledger on screen and the Agentic Marketplace (1:15). The screens name both: "read with Keenable" on the scan and the card, "CREEM credits" in the header, "1 credit paid via CREEM" on the card |
| **Business logic** | Who pays and why (0:00: €490–990 pre-study, unpaid screening), the price (on screen at 1:15: packs of €5 / €40 / €150, so €4 a check in the 10-pack and €3 in the 50-pack; spoken in Q&A #2), the neutrality wedge (1:15) |
| **Creativity** | Effective deadline and € per hour (0:37), client questions that change the verdict (0:54), past winners as a "should you" signal, tested live with Time Machine (1:03) |
| **Demo** | It runs, end to end, on screen, in under 90 seconds |

## Stage checklist

**30 minutes before**
- [ ] Start the app with `./deploy/local-demo.sh --fresh`, **without `--offline`**, and `DATA_MODE=hybrid` in `.env.local`. That's a production build on port **3123** (no dev badge) with a fresh wallet. Hybrid replays Kaukovahti from the cache, and every credit goes through CREEM, so "live debit" is true. `--offline` switches to the offline demo ledger, and then it isn't. A production build matters: in dev mode each page compiles the first time it's opened, and the call page took **6 seconds** in rehearsal.
- [ ] `APP_URL=http://localhost:3123` (the script warns if not), or CREEM's return goes nowhere.
- [ ] After the pre-purchase, open `/credits` and check the usage list shows **Pack bought** from CREEM, with no amber "Offline demo ledger" note.
- [ ] Buy 10 credits with the test card `4111 1111 1111 1111` (any future date, any CVC). The header pill should say **CREEM credits 10**, or 9 on the current `pitch-1611` wallet. Any balance of at least 1 works.
- [ ] Open every page once to warm it: front page, a scan, the EIC Smart Cities page, `/credits`. Then go back to the front page.
- [ ] **Time Machine tab (for 1:03): already precomputed on the pitch wallet** (saved 16:48, checked 17:00). Open **http://localhost:3123/companies/carbonaide-com-as-of-2026-04-15** in a **second tab**: instant, banner **Time Machine · as of 15 Apr 2026**, exactly **1 call fits: "European Innovation Council (EIC): EIC Accelerator" · 6 May 2026**. Only if that page is missing: on the front page type `carbonaide.com`, set the **Time Machine** date to **15 Apr 2026**, click **Check grants** (about 25 s live), and look for the EIC Accelerator row (**Check again** if it's missing; if it's still missing, use the old backtest line at 1:03). The pitch wallet's home list also shows a `claude.com` check from 16:12: harmless, don't open it.
- [ ] **Q&A tabs, ready but not shown unless asked:** **Tab 3:** the **Sprint** card for Kaukovahti, unlocked (1 credit), with the R&D question answered ("A new heat-loss prediction module… about two years of R&D and pilots") and **Check the answer** done, showing **"Claude Opus: pass."** Don't reload it: the judgement lives in the page. **Tab 4:** the CREEM test checkout, opened from **CREEM credits** → **Buy 1 credit**, **not paid**, showing the test-mode banner. **Tab 5 (optional):** a terminal with Claude Code connected to `http://localhost:3123/api/mcp`, after a finished agent run that found calls and spent a credit (`claude mcp add --transport http grant-verdict http://localhost:3123/api/mcp`, adding `--header "x-api-key: …"` if `AGENT_API_KEY` is set).
- [ ] Browser zoom 125–150% for the projector. Close other tabs, **except the tabs above**. Turn off notifications.

**Right before**
- [ ] **Tab 1:** front page open, **Kaukovahti URL typed in the box**. **Tab 2:** Carbonaide's Time Machine page (don't reload it). Wait until the header pill shows the balance ("CREEM credits 10", or 9) before typing. Text typed before the page has fully loaded is ignored, and **Check grants** stays grey (this happened in rehearsal).
- [ ] Don't unlock EIC Smart Cities before the pitch, or the "live debit" moment is gone. The other three calls can be unlocked in rehearsal.

**If something breaks on stage**
- Wifi down: nothing switches over by itself. Restart with `./deploy/local-demo.sh --offline` (about 10 seconds, reuses the last build). It serves the scan and the verdicts from the cache, with the offline demo ledger: 10 credits per wallet, buying paused (`ebc653a`). The Credits page then shows an amber "Offline demo ledger" note, so change two lines: at 0:27 say "that was a debit", not "a live debit", and at 1:15 say "That's the ledger", not "That's CREEM's own ledger".
- Wifi down: the Time Machine tab is already loaded, so don't reload it (a dated check needs the network).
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
> "Yes. There's an MCP server with five tools: find calls, get a verdict, buy credits, watch a call, get the balance. An agent pays with the same CREEM credits, and it's ready for CREEM's Agentic Marketplace: an agent that buys the pack gets its own key and wallet."
- `/api/mcp`: `find_calls`, `get_verdict` (1 credit), `buy_credits`, `watch_call`, `get_balance` (README; `deploy/marketplace.md`). Say "ready for" the Marketplace, not "listed in" it.

## Don't say

- "We predict who wins." We show published past-round numbers and rules.
- "Nobody shows past winners." GrantMatcher does for EU programmes. Say "national calls" and "how winners like you got in".
- "GrantMatcher doesn't cover CETP." Unverified.
- "€3 per check" alone. That's the 50-pack; the 10-pack is €4. Say "down to €3".
- "We're listed in CREEM's Agentic Marketplace." We're ready for it.
- Any number that isn't on the screen or in `research/judge-qa.md`.
