import { expect, test } from "vitest";
import { eurPerHour, recommendationFor } from "@/lib/data/score";
import { numberAppears, quoteAppears } from "@/lib/data/verify";
import type { Rule } from "@/lib/types";

test("eurPerHour", () => {
  expect(eurPerHour(2_500_000, 35 / 453, 120)).toBe(1610); // rounded to whole euros
  expect(eurPerHour(null, 0.1, 100)).toBeNull();
  expect(eurPerHour(100_000, null, 100)).toBeNull();
  expect(eurPerHour(100_000, 0.1, 0)).toBeNull();
});

const rule = (status: Rule["status"]): Rule => ({ text: "r", status, why: "w", source: { url: "https://x.example" } });

test("recommendationFor", () => {
  expect(recommendationFor([rule("pass"), rule("fail"), rule("unclear")])).toBe("dont_apply");
  expect(recommendationFor([rule("pass"), rule("unclear")])).toBe("apply_with_fixes");
  expect(recommendationFor([rule("pass"), rule("pass")])).toBe("apply");
});

const PAGE = `#### General conditions
To be an eligible applicant to EIC Accelerator, you must apply as one of the following eligible entities:

- a **single company** classified as a SME, and established within a Member State or an Associated Country (see [Annex 2](https://x)); or
- Companies from industries other than creative fields can apply if … at least 40% of the cost estimate.`;

test("quoteAppears ignores markdown, case, spacing and links", () => {
  expect(quoteAppears("a single company classified as a SME, and established within a Member State", PAGE)).toBe(true);
  expect(quoteAppears("established within a Member State or an Associated Country (see Annex 2)", PAGE)).toBe(true);
  expect(quoteAppears("“A single company classified as a SME”", PAGE)).toBe(true);
});

test("quoteAppears rejects invented or too-short quotes", () => {
  expect(quoteAppears("a single company classified as a large enterprise", PAGE)).toBe(false);
  expect(quoteAppears("SME", PAGE)).toBe(false);
});

test("quoteAppears accepts an ellipsis between parts in order", () => {
  expect(quoteAppears("To be an eligible applicant ... classified as a SME", PAGE)).toBe(true);
  expect(quoteAppears("classified as a SME ... To be an eligible applicant", PAGE)).toBe(false);
});

test("quoteAppears rejects a rule stitched together from scattered words", () => {
  expect(quoteAppears("To be an eligible applicant … a … at least 40% of the cost estimate", PAGE)).toBe(false); // "a" is not a phrase
  const far = `To be an eligible applicant you must apply. ${"Unrelated text. ".repeat(40)}Only SMEs qualify here.`;
  expect(quoteAppears("To be an eligible applicant … Only SMEs qualify here", far)).toBe(false); // 600+ characters apart
});

test("numberAppears", () => {
  expect(numberAppears(453, "453 full applications")).toBe(true);
  expect(numberAppears(1818, "received 1 818 applications")).toBe(true);
  expect(numberAppears(35, "selected 35 companies")).toBe(true);
  expect(numberAppears(35, "selected 353 companies")).toBe(false);
});

test("verdictSummary splits unclear into facts and conditions", async () => {
  const { verdictSummary } = await import("@/lib/data/score");
  const r = (status: "pass" | "fail" | "unclear", unclearKind: "fact" | "condition" | null = null) => ({ status, unclearKind });
  expect(verdictSummary([r("pass"), r("unclear", "fact"), r("unclear", "fact")]).label).toBe("Eligible if 2 facts check out");
  expect(verdictSummary([r("unclear", "condition"), r("unclear", "fact")]).label).toBe("Apply after 1 open condition · confirm 1 fact");
  expect(verdictSummary([r("fail"), r("unclear", "fact")]).label).toBe("Don't apply yet: 1 blocker");
  expect(verdictSummary([r("pass")]).label).toBe("Eligible: every rule checked passes");
});
