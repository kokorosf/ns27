import fs from "node:fs";
import { expect, test } from "vitest";
import { verdictSummary } from "@/lib/data/score";
import type { Verdict } from "@/lib/types";

// The demo replays data/cache/. These guard what a judge reads first on each card: the badge and the headline.

const CALLS = ["bf-sprint-grant", "cetp", "dut", "eic-accelerator", "eic-challenge-smart-cities"];
const load = (id: string): Verdict => {
  const j = JSON.parse(fs.readFileSync(`data/cache/verdict-${id}.json`, "utf8"));
  return j.verdict ?? j;
};

test("something a call only encourages or recommends is never an open condition", () => {
  for (const id of CALLS) {
    for (const r of load(id).rules) {
      if (/encourag|recommend/i.test(`${r.text} ${r.source.quote ?? ""}`)) expect(r.unclearKind, `${id}: ${r.text}`).not.toBe("condition");
    }
  }
});

test("EIC Smart Cities, the demo card: the badge reads 'Eligible if 3 facts check out' and the headline agrees", () => {
  const v = load("eic-challenge-smart-cities");
  expect(verdictSummary(v.rules).label).toBe("Eligible if 3 facts check out");
  expect(v.headline).toMatch(/^Eligible if 3 facts check out/);
  expect(v.headline).not.toMatch(/Apply once this is in place/);
});
