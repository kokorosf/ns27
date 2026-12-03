import { expect, test } from "vitest";
import { buildVerdict, scanCompany } from "@/lib/data";
import { isVerified } from "@/lib/data/score";
import { PAID_KEYS } from "@/lib/types";

test("mock scan returns calls without paid keys", async () => {
  const r = await scanCompany("https://sample.example");
  expect(r.calls.length).toBeGreaterThanOrEqual(2);
  for (const k of PAID_KEYS) expect(JSON.stringify(r)).not.toContain(`"${k}"`);
});

test("mock verdict for eic-accelerator has stage odds", async () => {
  const v = await buildVerdict("eic-accelerator", "https://sample.example");
  expect(v.odds?.stages.map((s) => s.count)).toEqual([453, 88, 35]);
  expect(isVerified(v)).toBe(true);
  expect(isVerified({ ...v, rules: [] })).toBe(false);
  expect(isVerified({ ...v, rules: [{ ...v.rules[0], source: { url: "" } }] })).toBe(false);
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
