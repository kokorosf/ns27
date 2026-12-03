import { storedVerdict } from "@/lib/credits/unlock";
import { getDb } from "@/lib/db";
import { AnswerLimitReached, judgeTextAnswer, MAX_ANSWER_CHARS, takeAnswerSlot } from "@/lib/data/judge-answer";
import { DEMO_USER_ID, type AnswerJudgement, type JudgeAnswerResponse } from "@/lib/types";

// POST {companyUrl, askId, answer} → JudgeAnswerResponse: Claude Opus reads a written client answer against the rule's
// quoted words and says pass / fail / unclear. Only on a verdict this user already paid for, and free (no credit):
// the question is part of the paid card. Same answer twice → the first judgement, without a second Claude call.
// New answers are capped per hour (ANSWER_CHECKS_PER_HOUR), since the hosted demo wallet is shared and public.

const cache = new Map<string, AnswerJudgement>();

const reply = (body: JudgeAnswerResponse, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: callId } = await params;
  const body = (await req.json().catch(() => ({}))) as { companyUrl?: unknown; askId?: unknown; answer?: unknown };
  const companyUrl = typeof body.companyUrl === "string" ? body.companyUrl.trim() : "";
  const askId = typeof body.askId === "string" ? body.askId : "";
  const answer = typeof body.answer === "string" ? body.answer.trim() : "";
  if (!answer) return reply({ error: "Write the client's answer first." }, 400);
  if (answer.length > MAX_ANSWER_CHARS) return reply({ error: `Keep the answer under ${MAX_ANSWER_CHARS} characters.` }, 400);

  const verdict = companyUrl ? storedVerdict(DEMO_USER_ID, callId, companyUrl) : null;
  if (!verdict) return reply({ error: "Unlock this verdict first." }, 402);
  const rule = verdict.rules.find((r) => r.ask?.id === askId);
  if (!rule?.ask || rule.ask.input.kind !== "text") return reply({ error: "This verdict has no written question with that id." }, 400);

  const key = JSON.stringify([callId, companyUrl, askId, answer]);
  const hit = cache.get(key);
  if (hit) return reply({ judgement: hit });

  try {
    takeAnswerSlot();
  } catch (err) {
    if (err instanceof AnswerLimitReached) return reply({ error: err.message }, 429);
    throw err;
  }
  const title = (getDb().prepare("SELECT title FROM calls WHERE id = ?").get(callId) as { title: string } | undefined)?.title ?? callId;
  try {
    const judgement = await judgeTextAnswer(title, rule, rule.ask, answer);
    if (cache.size > 500) cache.clear();
    cache.set(key, judgement);
    return reply({ judgement });
  } catch {
    return reply({ error: "Couldn't check the answer right now. It's kept as a note; try again in a moment." }, 503);
  }
}
