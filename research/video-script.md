# 2-minute video: shot list and voice-over (for Koko)

The video is where the **full CREEM purchase** is shown (the stage pitch skips it to save time). About 230 spoken words in 2:00. Every label below is the app's own wording, checked on the production build at 16:04. Numbers are the cached Kaukovahti run, the same as `PITCH.md`.

## Before recording (5 minutes)

- [ ] Start the app with a **fresh wallet** (balance 0, so the purchase is real on camera): `./deploy/local-demo.sh --fresh`. Optional: `creem listen` in another terminal. The return page adds the credits even without it. **Keep terminals off screen:** they can show keys.
- [ ] Browser: one window, zoom 125%, bookmarks bar hidden, other tabs closed, notifications off (macOS Focus).
- [ ] Open each page once to warm it (front page, the company page, EIC Smart Cities, Sprint, Credits), then go back to the front page and type the Kaukovahti URL: `https://kokorosf.github.io/kaukovahti/`.
- [ ] CREEM test checkout: card `4111 1111 1111 1111`, any future date (e.g. 12/30), any CVC (e.g. 123), any name, a test email.
- [ ] Record with QuickTime (File → New Screen Recording) or OBS, 1080p. Voice-over live, or recorded afterwards over the clip.

## Shot list

| Time | On screen | Voice-over |
|---|---|---|
| **0:00–0:12** | Front page, Kaukovahti URL in the box | "Grant consultants screen every startup that calls them, mostly unpaid, and the honest answer is usually 'don't apply'. Grant Verdict gives that answer in about a minute, with sources." |
| **0:12–0:25** | Click **Check grants**. The company page: **4 calls fit · 37 calls checked, 33 excluded by their rules · read with Keenable** | "Paste a website. Keenable reads it and the funders' own pages: 37 calls checked, 33 ruled out by their own rules, 4 that fit. The list is free." |
| **0:25–0:50** | Open **EIC Smart Cities** → **Unlock for 1 credit** → "You have no credits left." → **Buy 10 credits (€40) and unlock** → CREEM's test checkout → pay → back on the call, the verdict opens. Header: **CREEM credits 9** | "A verdict costs one credit. With none left, CREEM's checkout opens: ten credits for forty euros. Pay, and you come straight back with the verdict open. CREEM holds the balance; that click was a live debit." |
| **0:50–1:10** | The band **"Eligible if 3 facts check out"**. Point at a quoted rule and its source link, the sidebar (**17 Mar 2027** effective, **20 Jan 2027** struck through, **€2,146** per hour), then scroll to **Odds last round: 453 / 88 / 35** | "Every rule is quoted from the funder and checked against the page. The deadline says 20 January, but a short proposal needs a GO first, so it's really 17 March. Last round 453 applied and 35 were funded: about 2,100 euros per hour of writing." |
| **1:10–1:22** | Under the rules: **Yes, measured in the pilots** → **Yes, a letter of intent is in hand** → **No**. Scroll up: **"Eligible: every rule checked passes"** | "What the website can't settle becomes a question for the client's first call. Answer it, and the verdict updates." |
| **1:22–1:32** | *(Optional; cut it if over time.)* **Sprint** card → **Unlock for 1 credit** → type the client's answer in the R&D question → **Check the answer** → **"Claude Opus: pass."** | "Written answers are judged by Claude Opus against the funder's exact words." |
| **1:32–1:47** | Scroll to **Winners like you**, then **Show all 28** (read with Keenable SELECT) | "Eligibility tells you if you can apply. Past winners tell you if you should. Backtested with Keenable Time Machine: no winner blocked, 9 of 13 ineligible companies stopped." |
| **1:47–2:00** | Click the **CREEM credits** pill: the packs, then the usage list ("Read live from CREEM's credit ledger") with the pack and the debits | "That's CREEM's own ledger. AI agents can spend the same credits, and we're built for CREEM's Agentic Marketplace. We sell only the check, so consultants never feed a competitor." |

**Alternative to the optional Opus shot: Alex's Time Machine date (16:29).** A strong Keenable shot. It works on every machine with the current build: our shared Keenable key has had Time Machine since about 16:38. The pitch laptop's server on port 3123 runs a 16:11 build without the date box, so rebuild it first (`./deploy/local-demo.sh`). On the home page, enter `carbonaide.com` with the date **15 Apr 2026** next to **Check grants**, then open the **EIC Accelerator**. Voice-over: *"Keenable Time Machine reads the web as it was. In April, before the results, our verdict for Carbonaide said 'Eligible if 3 facts check out'. In November, Carbonaide won."* The live run takes about a minute, so cut the waiting in the edit.

Text to type in the Sprint answer box (optional shot): *"A new heat-loss prediction module for older district-heating networks. It's at concept stage; after the project it needs about two years of R&D and pilots."*

## Upload

- YouTube, **Unlisted** (or Public if the organisers ask). Title: *"Grant Verdict: sourced go/no-go verdicts for grant consultants (Keenable × CREEM)"*.
- Put the link in the submission with the description and the repo: https://github.com/kokorosf/ns27

## Don't say or show

- "Listed on CREEM's marketplace": say "built for".
- A terminal, `.env.local` or the CREEM dashboard with keys.
- Any number that isn't on the screen.
