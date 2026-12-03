import { beforeEach, expect, test } from "vitest";
import { resetDbForTests } from "@/lib/db";
import { addMember, agentId, checkLimit, listMembers, managerId, markRefunded, recordUsage, setLimit, usageLog } from "@/lib/workspace";

const WS = "ws-test";
beforeEach(() => resetDbForTests());

test("a new workspace gets a manager, two consultants and an agent", () => {
  const ms = listMembers(WS);
  expect(ms.map((m) => m.role)).toEqual(["manager", "consultant", "consultant", "agent"]);
  expect(ms.find((m) => m.id === managerId(WS))?.monthlyLimit).toBeNull();
});

test("the monthly limit stops the next verdict, refunds don't count", () => {
  const anna = addMember(WS, "Anna", 2);
  expect(checkLimit(WS, anna.id).ok).toBe(true);
  recordUsage(WS, anna.id, "txn1", "cetp", "https://a.example");
  recordUsage(WS, anna.id, "txn2", "dut", "https://a.example");
  expect(checkLimit(WS, anna.id)).toMatchObject({ ok: false, used: 2, limit: 2 });
  markRefunded("txn2");
  expect(checkLimit(WS, anna.id)).toMatchObject({ ok: true, used: 1 });
  setLimit(WS, anna.id, null);
  recordUsage(WS, anna.id, "txn3", "eic", "https://a.example");
  expect(checkLimit(WS, anna.id).ok).toBe(true);
});

test("usage log names who opened what, newest first", () => {
  recordUsage(WS, agentId(WS), "txnA", "cetp", "https://b.example");
  const log = usageLog(WS);
  expect(log[0]).toMatchObject({ memberName: "AI agent (MCP)", callId: "cetp", refunded: false });
});

test("only the manager can change limits", async () => {
  const { PATCH } = await import("@/app/api/workspace/members/[id]/route");
  const req = (who: string) =>
    new Request("http://localhost/api/workspace/members/x", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: `gv_member=${encodeURIComponent(who)}` },
      body: JSON.stringify({ monthlyLimit: 7 }),
    });
  const ctx = { params: Promise.resolve({ id: encodeURIComponent("demo:anna") }) };
  expect((await PATCH(req("demo:anna"), ctx)).status).toBe(403);
  expect((await PATCH(req("demo:manager"), ctx)).status).toBe(200);
});
