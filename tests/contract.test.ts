import { expect, test } from "vitest";
import { buildVerdict, scanCompany } from "@/lib/data";
import { isVerified } from "@/lib/data/score";
import { PAID_KEYS } from "@/lib/types";

test("mock scan returns calls without paid keys", async () => {
  const r = await scanCompany("https://sample.example");
  expect(r.calls.length).toBeGreaterThanOrEqual(2);
  for (const k of PAID_KEYS) expect(JSON.stringify(r)).not.toContain(`"${k}"`);
});

test("mock verdict for the EIC challenge has stage odds and an effective deadline", async () => {
  const v = await buildVerdict("eic-challenge-smart-cities", "https://sample.example");
  expect(v.odds?.stages.map((s) => s.count)).toEqual([453, 88, 35]);
  expect(isVerified(v)).toBe(true);
  expect(isVerified({ ...v, rules: [] })).toBe(false);
  expect(isVerified({ ...v, rules: [{ ...v.rules[0], source: { url: "" } }] })).toBe(false);
  expect(v.effectiveDeadline?.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test("mock CETP verdict fails the consortium rule", async () => {
  const v = await buildVerdict("cetp", "https://sample.example");
  expect(v.recommendation).toBe("dont_apply");
  expect(v.odds?.stages.map((s) => s.count)).toEqual([378, 121, 109, 50]);
});

test("every mock call has a verdict", async () => {
  const r = await scanCompany("https://sample.example");
  for (const call of r.calls) {
    const v = await buildVerdict(call.id, r.company.url);
    expect(v.callId).toBe(call.id);
    expect(isVerified(v)).toBe(true);
  }
});

test("unknown call id is rejected", async () => {
  await expect(buildVerdict("no-such-call", "https://sample.example")).rejects.toThrow();
});
