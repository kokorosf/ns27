import { beforeEach, expect, test, vi } from "vitest";
import { getDb, resetDbForTests } from "@/lib/db";
import { mockVerdict } from "@/lib/data/mock";
import { applyAnswers } from "@/lib/data/answers";
import { resetAnswerSlotsForTests } from "@/lib/data/judge-answer";
import { DEMO_USER_ID, PAID_KEYS, type Verdict } from "@/lib/types";

// Written client answers: Claude Opus judges them against the rule's quoted words, on unlocked verdicts only, free.

const h = vi.hoisted(() => ({ calls: [] as { prompt: string; opts: { model?: string } }[], status: "pass" as "pass" | "fail" | "unclear" }));
vi.mock("@/lib/llm", () => ({
  extractJson: async (prompt: string, _schema: unknown, opts: { model?: string }) => {
    h.calls.push({ prompt, opts });
    return { status: h.status, why: "Based on the client's answer, the project validates a new module.", followUp: "How much R&D remains?" };
  },
}));
import { POST as answerPOST } from "@/app/api/calls/[id]/answer/route";

const URL_ = "https://sample.example";
const CALL = "bf-sprint-grant";

/** A verdict with one written question (q_text) on an unclear rule. */
async function withTextQuestion(): Promise<Verdict> {
  const v = await mockVerdict("eic-challenge-smart-cities", URL_);
  v.callId = CALL;
  v.rules = [
    ...v.rules.map((r) => ({ ...r, status: "pass" as const, ask: null })),
    {
      text: "Solution must be at an early stage and still need significant further R&D",
      status: "unclear",
      why: "Website claims TRL 6 with pilots running.",
      source: { url: "https://www.businessfinland.fi/sprint", quote: "The grant is intended for the early stages of developing a solution." },
      ask: { id: "q_text", question: "Which new solution would the project validate?", input: { kind: "text", placeholder: null } },
    },
  ];
  return v;
}

function unlocked(v: Verdict) {
  const db = getDb();
  db.prepare("INSERT INTO verdicts(call_id, company_url, json, created_at) VALUES (?, ?, ?, ?)").run(v.callId, v.companyUrl, JSON.stringify(v), "now");
  db.prepare("INSERT INTO unlocks(user_id, call_id, company_url, debit_txn_id, created_at) VALUES (?, ?, ?, ?, ?)").run(DEMO_USER_ID, v.callId, v.companyUrl, "txn_1", "now");
}

const post = (body: unknown) =>
  answerPOST(new Request(`http://localhost/api/calls/${CALL}/answer`, { method: "POST", body: JSON.stringify(body) }), { params: Promise.resolve({ id: CALL }) });

beforeEach(() => {
  resetDbForTests();
  resetAnswerSlotsForTests();
  vi.unstubAllEnvs();
  h.calls = [];
  h.status = "pass";
});

test("hourly cap: new answers past ANSWER_CHECKS_PER_HOUR → 429 with no Claude call; a repeated answer stays free", async () => {
  vi.stubEnv("ANSWER_CHECKS_PER_HOUR", "1");
  unlocked(await withTextQuestion());
  expect((await post({ companyUrl: URL_, askId: "q_text", answer: "First answer" })).status).toBe(200);
  const r = await post({ companyUrl: URL_, askId: "q_text", answer: "Second answer" });
  expect(r.status).toBe(429);
  expect((await r.json()).error).toContain("kept as a note");
  expect((await post({ companyUrl: URL_, askId: "q_text", answer: "First answer" })).status).toBe(200);
  expect(h.calls).toHaveLength(1);
});

test("locked verdict → 402 with no paid fields and no Claude call", async () => {
  const v = await withTextQuestion();
  getDb().prepare("INSERT INTO verdicts(call_id, company_url, json, created_at) VALUES (?, ?, ?, ?)").run(v.callId, v.companyUrl, JSON.stringify(v), "now");
  const r = await post({ companyUrl: ` ${URL_} `, askId: "q_text", answer: "A heat-loss module" });
  expect(r.status).toBe(402);
  const text = await r.text();
  for (const k of PAID_KEYS) expect(text).not.toContain(`"${k}"`);
  expect(h.calls).toHaveLength(0);
});

test("unlocked: judged by Opus with the funder's words in the prompt; same answer twice → one Claude call", async () => {
  unlocked(await withTextQuestion());
  const r = await post({ companyUrl: URL_, askId: "q_text", answer: "A new heat-loss module, two more years of R&D" });
  expect(r.status).toBe(200);
  const body = await r.json();
  expect(body.judgement).toMatchObject({ status: "pass", followUp: null, model: "claude-opus-5-5" });
  expect(h.calls[0].opts.model).toBe("claude-opus-5-5");
  expect(h.calls[0].prompt).toContain("The grant is intended for the early stages");
  expect(h.calls[0].prompt).toContain("A new heat-loss module");
  await post({ companyUrl: URL_, askId: "q_text", answer: "A new heat-loss module, two more years of R&D" });
  expect(h.calls).toHaveLength(1);
});

test("unclear keeps the follow-up question", async () => {
  unlocked(await withTextQuestion());
  h.status = "unclear";
  const body = await (await post({ companyUrl: URL_, askId: "q_text", answer: "Something new" })).json();
  expect(body.judgement).toMatchObject({ status: "unclear", followUp: "How much R&D remains?" });
});

test("empty, too long, or not a written question → 400 and no Claude call", async () => {
  const v = await withTextQuestion();
  unlocked(v);
  expect((await post({ companyUrl: URL_, askId: "q_text", answer: "  " })).status).toBe(400);
  expect((await post({ companyUrl: URL_, askId: "q_text", answer: "x".repeat(1001) })).status).toBe(400);
  expect((await post({ companyUrl: URL_, askId: "nope", answer: "A module" })).status).toBe(400);
  expect(h.calls).toHaveLength(0);
});

test("the judged status re-marks the rule only while the answer on screen is the one judged", async () => {
  const v = await withTextQuestion();
  expect(applyAnswers(v, { q_text: "A module" }).recommendation).toBe("apply_with_fixes"); // text alone settles nothing
  const judged = { q_text: { answer: "A module", status: "pass" as const } };
  const yes = applyAnswers(v, { q_text: "A module" }, judged);
  expect(yes.recommendation).toBe("apply");
  expect(yes.rules.find((r) => r.ask?.id === "q_text")).toMatchObject({ status: "pass", answered: true, originalStatus: "unclear" });
  expect(applyAnswers(v, { q_text: "A module, edited" }, judged).recommendation).toBe("apply_with_fixes");
  expect(applyAnswers(v, { q_text: "A module" }, { q_text: { answer: "A module", status: "fail" } }).recommendation).toBe("dont_apply");
});
