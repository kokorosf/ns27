# 2-minute video: recorded by Alex on the hosted demo, Time Machine shown live

**The plan (Oliver, 17:03):** **Alex records the video on his own screen**, against the **hosted demo: https://95-216-229-241.sslip.io**. Nothing to install, CREEM's checkout works there, and **Time Machine always runs live**, so the real process is on camera. The stage pitch uses precomputed results on Oliver's laptop (`PITCH.md`). **Kaukovahti shows how it works** (it replays instantly on hosted: a run from earlier today). **Carbonaide shows that it works**, and its Time Machine scan and verdict run live, so the waits are real.

## Setup (Alex, 3 minutes)

- Browser: open **https://95-216-229-241.sslip.io**, zoom 125%, hide bookmarks, close other tabs, notifications off.
- Record with QuickTime (File → New Screen Recording) or OBS, 1080p. One continuous take; don't pause during the waits.
- The hosted wallet is shared and has about 26 credits, so unlocks work. The purchase is shown from the **CREEM credits** page (test card `4111 1111 1111 1111`, any future date, any CVC).
- Track B (Oliver's session) **holds hosted deploys while Alex records**, because a redeploy gives a few seconds of 502 errors.
- Measured live times: Time Machine scan **15–25 s** (hosted 15 s at 16:43, laptop 24 s at 16:56), a live verdict **40–80 s**. Speed up only those waits (4×), labelled **"LIVE · 4× · real time 0:xx"**.

## Shot list

**Use 14 Apr 2026 in the video, not 15 Apr** (track B, 17:05). The shared hosted wallet already unlocked Carbonaide's verdict as of 15 Apr in a 16:43 test, so it would open instantly. 14 Apr is a fresh company page and verdict, so the scan and the verdict both run live on camera, and the EIC Accelerator deadline (6 May 2026) is still ahead. The stage keeps 15 Apr (precomputed on Oliver's laptop).

| Time (edited) | On screen | Voice-over |
|---|---|---|
| **0:00–0:10** | Front page, `https://kokorosf.github.io/kaukovahti/` typed in | "Grant consultants screen every startup that calls them, mostly unpaid, and the honest answer is usually 'don't apply'. Grant Verdict gives that answer with sources." |
| **0:10–0:20** | **Check grants**: Kaukovahti's company page, **4 calls fit · 37 calls checked, 33 excluded by their rules · read with Keenable** (a precomputed run, instant) | "Keenable reads the company's website and the funders' own pages, and each call's rules rule most of them out. The list is free." |
| **0:20–0:45** | Open **EIC Smart Cities** → **Unlock for 1 credit** (or it opens straight away if the shared wallet already paid for it). The band **"Eligible if 3 facts check out"**, a quoted rule with its source, the sidebar (**17 Mar 2027** effective, **20 Jan 2027** struck through, **€2,146** per hour), **Odds last round 453 / 88 / 35** | "A verdict is one credit, taken by CREEM. Every rule is quoted from the funder and checked against the page. The deadline says 20 January, but a short proposal needs a GO first, so it's really 17 March. Last round, 453 applied and 35 were funded." |
| **0:45–0:55** | Under the rules: **Yes, measured in the pilots** → **Yes, a letter of intent is in hand** → **No**. The band turns teal: **"Eligible: every rule checked passes"** | "What the website can't settle becomes a question for the client's first call. Answer it, and the verdict updates." |
| **0:55–1:15** | **Time Machine, live:** front page → `carbonaide.com`, set the **Time Machine** date to **14 Apr 2026** → **Check grants**. The live progress steps (**4×**, label with the real time). The banner **Time Machine · as of 14 Apr 2026**, the **EIC Accelerator** row with deadline **6 May 2026** (the title varies, e.g. "European Innovation Council (EIC): EIC Accelerator") | "Eligibility tells you if you can apply. Past winners tell you if you should. And Keenable Time Machine tests it live: this is Carbonaide, read as the web was in April, before the results." |
| **1:15–1:40** | **See the verdict** on the EIC Accelerator row → **Unlock for 1 credit**. The **live** verdict steps ("Reading the call's rules…", "Checking every quote against its page…"), **4×**, labelled. The band (Alex's run at 16:29: **"Eligible if 3 facts check out"**) | "Here's the verdict we'd have given in April, built live from the pages as they were then. In November, Carbonaide won the EIC Accelerator." |
| **1:40–2:00** | The **CREEM credits** pill → **Buy 10 credits (€40)** → CREEM's test checkout (typing at 2×) → back: **Credits added** → the usage list from CREEM's ledger: the pack and the debits | "Credits are bought through CREEM, which holds the balance: every unlock is a CREEM debit, and a verdict we can't source is refunded. We're built for CREEM's Agentic Marketplace, and we sell only the check, so consultants never feed a competitor." |

**If the Time Machine run doesn't list the EIC Accelerator** (live runs vary: 1 to 3 calls fit), click **Check again**. If it's still missing, skip 1:15–1:40 and say: "Backtested with Keenable Time Machine: no winner blocked, 9 of 13 ineligible companies stopped."

**If the live verdict is slow or fails,** keep recording: a failed verdict refunds its credit ("Credit refunded"), which is a feature worth showing. Then cut back to the Time Machine company page.

**Alternative (only if Alex prefers Kaukovahti itself to run live):** on his own machine with CREEM test keys in `.env.local`, run `DATA_MODE=live APP_URL=http://localhost:3124 DEMO_USER_ID=video-$(date +%s) npx next start -p 3124` after a build. A live Kaukovahti scan took 32 s and a live verdict 77 s in a trial at 16:53, with different counts (58 / 51 / 7) than the precomputed run.

## Edit (Mac: iMovie, or CapCut/DaVinci)

1. Import the recording. At each wait (the scan, the verdict, the Time Machine scan), split the clip and set **speed 4×**. Speed up the checkout typing **2×**.
2. Add a small title on each sped-up part: **"LIVE · 4× · real time 0:xx"**, with the real duration. That's the honest proof that it runs.
3. Keep it to **2:00** or less. Add the voice-over (live while recording, or recorded over the edit).
4. Export at 1080p.

## Upload

- YouTube, **Unlisted** (or Public if the organisers ask). Title: *"Grant Verdict: sourced go/no-go verdicts for grant consultants (Keenable × CREEM)"*. Allow about 5 minutes for processing.
- Put the link in the submission with the description and the repo: https://github.com/kokorosf/ns27

## Don't say or show

- "Listed on CREEM's marketplace": say "built for".
- A terminal, `.env.local` or the CREEM dashboard with keys.
- A number that isn't on the screen.
