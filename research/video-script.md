# 2-minute video: the real process, live (for Koko and Oliver)

**The plan (Oliver, 16:55):** the **video shows the real process in live mode**: every scan and verdict actually runs, with the waits sped up and labelled. The **stage pitch uses precomputed results** (`PITCH.md`): instant, with a preloaded tab for every extra feature. Same laptop, two servers, no code changes.

**Which company where (Oliver, 16:57):** **Kaukovahti** (fictional) shows **how it works**: the full flow, every feature, no real company's data. **Carbonaide** (real, an EIC Accelerator winner announced 16 Nov 2026) shows **that it works**, in the Time Machine moment only, where being real is the point. Same split on stage and in the video.

## Setup: a second, live server on port 3124 (5 minutes)

**Already running (17:00):** the video server is up at **http://localhost:3124**, live mode, wallet `video-1796309973` with **0 credits**, in a background `screen` session named **"video"**. **Don't scan or unlock anything there before recording**, or the first run and the purchase happen off camera. Stop it after recording with `screen -S video -X quit`. The pitch server on **3123** keeps running untouched (track B's session "pitch").

To start it again by hand, from the repo root on Oliver's laptop:

```bash
DATA_MODE=live APP_URL=http://localhost:3124 DEMO_USER_ID=video-$(date +%s) npx next start -p 3124
```

- `DATA_MODE=live`: Kaukovahti is really scanned and judged (Keenable + Claude), not replayed. A shell variable overrides `.env.local` (checked 16:50).
- A new `DEMO_USER_ID` gives a **fresh wallet with 0 credits**, so the CREEM purchase happens on camera. CREEM sends the buyer back to `APP_URL`, so 3124 must match.
- It reuses the 16:48 production build. **Don't run `./deploy/local-demo.sh` for the video:** it rebuilds and restarts the pitch server on 3123.
- Stop it with Ctrl-C after recording. Keep terminals off screen, since they can show keys.

Browser: open `http://localhost:3124`, zoom 125%, hide bookmarks, close other tabs, notifications off. CREEM test card `4111 1111 1111 1111`, any future date, any CVC.

## Shot list: record one continuous take, don't pause during waits

Live runs take time, which is the point of this video. **Measured in a trial on this laptop's 16:48 build (16:53–16:56):** Kaukovahti scan **32 s** (58 checked, 51 excluded, **7 fit**), EIC Smart Cities verdict **77 s** (verified, charged 3 → 2, "Eligible if 4 facts check out"), Carbonaide Time Machine scan **24 s** (EIC Accelerator first, 6 May 2026). **A live run gives different counts than the precomputed stage run (37 / 33 / 4)**, so **read the numbers on screen**, never the ones in `PITCH.md`. If anyone compares: the stage replays a run from earlier today, and the video is a fresh live run.

| Time (edited) | On screen | Voice-over |
|---|---|---|
| **0:00–0:10** | Front page, Kaukovahti URL typed in | "Grant consultants screen every startup that calls them, mostly unpaid, and the honest answer is usually 'don't apply'. Grant Verdict gives that answer with sources." |
| **0:10–0:24** | Click **Check grants**. The **live** progress steps: "Reading the website with Keenable…", "Searching…", "step 1 of 5"… **Speed up 4×**, label **"LIVE · 4× · real time 0:30"** (use the real time). The company page: N calls fit, N checked, N excluded, read with Keenable | "This is live. Keenable reads the company's website and the funders' own pages, and each call's rules rule most of them out. The list is free." |
| **0:24–0:50** | Open **EIC Smart Cities** → **Unlock for 1 credit** → "You have no credits left." → **Buy 10 credits (€40) and unlock** → CREEM's test checkout (speed up the typing 2×) → back on the call. The **live** verdict steps: "Taking one credit…", "Reading the call's rules on the funder's page…", "Checking every quote against its page…". **4×** (77 s becomes about 19 s), label **"LIVE · 4× · real time 1:17"** | "A verdict costs one credit. With none left, CREEM's checkout opens. Pay, and you're back on the call while the verdict is built: CREEM takes the credit, Claude reads the funder's rules, and our code checks every quote against the page. If it can't, the credit comes back." |
| **0:50–1:08** | The verdict band. A quoted rule with its source link. The sidebar: effective deadline vs stated, € per hour. Scroll to **Odds last round** | "Every rule is quoted word for word, with its source. The real deadline is earlier than the stated one: a short proposal needs a GO first. Last round's published odds, and what an hour of writing is worth." |
| **1:08–1:18** | Answer the client questions under the rules (e.g. **Yes, measured in the pilots** → **Yes, a letter of intent is in hand** → **No**). The band updates | "What the website can't settle becomes a question for the client's first call. Answer it, and the verdict updates." |
| **1:18–1:28** | Scroll to **Winners like you** | "Eligibility tells you if you can apply. Past winners tell you if you should." |
| **1:28–1:45** | Front page → `carbonaide.com`, **Time Machine** date **15 Apr 2026** → **Check grants**. **Live**, 4×, label with the real time. The banner **Time Machine · as of 15 Apr 2026**. Point at the **EIC Accelerator** row, deadline **6 May 2026** (the title varies: e.g. "European Innovation Council (EIC): EIC Accelerator") | "Keenable Time Machine reads the web as it was. This is Carbonaide in April, before the results: we list the EIC Accelerator. In November, Carbonaide won it." |
| **1:45–2:00** | Click the **CREEM credits** pill: the pack bought and the debit, in "Read live from CREEM's credit ledger" | "That's CREEM's own ledger. AI agents can spend the same credits, and we're built for CREEM's Agentic Marketplace. We sell only the check, so consultants never feed a competitor." |

**If the Time Machine run doesn't list the EIC Accelerator** (live runs vary: 1 to 3 calls fit), click **Check again**. If it's still missing, cut the shot and say the backtest line instead: "Backtested with Keenable Time Machine: no winner blocked, 9 of 13 ineligible companies stopped."

**Optional extra, the first thing to cut:** the **Sprint** card → **Unlock for 1 credit** (another live verdict) → type in the R&D question *"A new heat-loss prediction module for older district-heating networks. It's at concept stage; after the project it needs about two years of R&D and pilots."* → **Check the answer** → **"Claude Opus: pass."** Voice-over: *"Written answers are judged by Claude Opus against the funder's exact words."*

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
