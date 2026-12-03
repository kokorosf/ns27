# CLAUDE.md

Shared instructions for every coding agent working on this repo (Claude Code, Kiro, Lovable, anything else).

**Start here (3 December, 11:45):** read `FINAL_PLAN.md`, the merged team plan. Then run `gh issue list --repo kokorosf/ns27 --label team` and read the pinned decisions issue (#1) and your track's issue (#2 A data, #3 B payments + hosting, #4 C frontend + pitch). **Hold:** don't start track work until all three teammates have agreed in the latest sign-off comment on issue #1 (`gh issue view 1 --repo kokorosf/ns27 --comments`). If they haven't, tell your human and ask them to reply there. Teammates post updates for each other's agents as issue comments, so check them before starting a task and post there when you change a shared contract or finish a checkpoint.

`FINAL_PLAN.md` holds the product, the customer, the sponsor API reference, the demo script, the team split and the build tasks (Part 2). If this file and that one disagree, `FINAL_PLAN.md` wins. If either disagrees with the team (issue #1), the team wins: ask. `alexidea.md`, `oliverplan.md`, `kokoideas.md` and `research/` are the sources it was merged from: read them for evidence, not instructions.

## Situation

- Arctic Express Ground Hack, **Thursday 3 December 2026**. Submission deadline **18:00 Helsinki time (EET)**, first-round pitch 18:15.
- Three people build in parallel on separate laptops and push to `https://github.com/kokorosf/ns27` (`main`). **The repo is public:** anyone can read what you push.
- MCP servers for Keenable and CREEM are set up in `.mcp.json`. Export `KEENABLE_API_KEY` in your shell; CREEM signs in through the browser (choose test mode). CREEM's Claude skill: `/plugin marketplace add armitage-labs/creem-skills`, then install `creem-api`.
- Judged on five criteria, 20 points each: technical execution, CREEM + Keenable integration, business logic, creativity, demo. **The demo running end to end matters more than anything else.**

## Hard rules

1. **Nothing written before the event.** No code copied from older private projects. Credit every open-source library, API and model in `README.md`.
2. **Secrets never go in git.** Keys live in `.env.local` (or `.env`) only. Keep `.env.example` up to date with variable names and no values.
3. **CREEM test mode only** (sandbox keys, test cards) until the team says otherwise.
4. **Paid fields never leave the server unpaid.** Deduct the credit first, then return the verdict. If the verdict can't be verified (no source found for the rules), refund the credit.
5. **Webhooks:** verify the signature, store each event id, and process each event only once.
6. **Every claim in a verdict carries a source URL.** If there is no source, mark it `unclear`. Never invent a rule, a winner or an odds figure.
7. **Check sponsor API details against the live docs** before relying on them: `https://docs.keenable.ai/llms.txt`, `https://docs.creem.io/llms.txt`, `https://docs.verda.com`.
8. **Keep the offline fallback working:** a cached result for one startup URL and one call, so the demo survives bad wifi or a failed API.

## How to work today

- Speed over polish. Add tests only where a bug would cost money or break the demo: the credit ledger, the webhook handler and refunds.
- Build against the shared schema and mock data first, then swap in the real APIs.
- Small commits, pull before you push, and never force-push `main`.
- Don't add features after 16:00. From then on, only fixes, the video and the pitch.
- Don't build anything on the "Dropped ideas" list (`FINAL_PLAN.md` section 14).

## Commands

- Install: `npm install` (Node 22).
- Env: `cp .env.example .env.local` and fill in the keys you need. With nothing set, the app runs on mock data.
- Dev server: `npm run dev`, then open http://localhost:3000.
- Tests: `npm test` (vitest; uses mock data and an in-memory database).
- Type check: `npx next typegen && npx tsc --noEmit`.
- Data source: `DATA_MODE=mock` (default), `DATA_MODE=live` (Keenable + Claude), `DEMO_OFFLINE=1` (reads `data/cache/`), or `DATA_MODE=hybrid` (the hosted demo: the sample company from `data/cache/`, other websites live, capped per hour by `LIVE_SCANS_PER_HOUR` (default 30) and `LIVE_VERDICTS_PER_HOUR` (default 15)).
- Agent access (MCP): with the dev server running, `claude mcp add --transport http grant-verdict http://localhost:3000/api/mcp` (add `--header "x-api-key: $AGENT_API_KEY"` if `AGENT_API_KEY` is set). Tools: `find_calls`, `get_verdict` (1 credit), `buy_credits`, `watch_call`, `get_balance`.
- Claude backend: `LLM_BACKEND=cli` uses the local Claude Code login (development), `LLM_BACKEND=api` uses `ANTHROPIC_API_KEY` (hosting). Empty = api when the key is set, else cli.
- Offline cache for the demo company: `npm run cache:demo -- https://kokorosf.github.io/kaukovahti/` (writes `data/cache/`).
- Backtests (need Keenable Time Machine): `npx tsx --env-file=.env.local scripts/backtest-odds.ts` (odds shown before a round vs actual) and `scripts/backtest.ts` (EIC winners vs should-not-qualify, as of 15 April 2026). Reports in `research/backtest-*.md`.
- Winners table (Keenable SELECT, about 1 minute per call): `npx tsx --env-file=.env.local scripts/winners-table.ts <callId>` (writes `data/winners/`).

## Stack notes

- **Next.js 16.5, React 19, Tailwind 4.** This Next.js differs from older versions: read the guide in `node_modules/next/dist/docs/` before writing Next.js code (see `AGENTS.md`).
- In route handlers and pages, `params` is a Promise: `const { id } = await params`.
- Cache Components is switched off in `next.config.ts`, so routes run at request time as in older versions.
- Shared types live in `lib/types.ts`. `lib/` was ignored by the Python `.gitignore` template; `/lib/` is now re-included at the bottom of `.gitignore`.
- The API routes marked `STUB (Task 0)` return mock responses in the final shapes. Replace them in your track.
