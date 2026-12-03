import { expect, test } from "vitest";
import { buildVerdict } from "@/lib/data";
import { applyAnswers, statusFromAnswer } from "@/lib/data/answers";
import type { ClientInput } from "@/lib/types";

test("statusFromAnswer handles every input kind", () => {
  expect(statusFromAnswer({ kind: "yesno", passIf: true }, true)).toBe("pass");
  expect(statusFromAnswer({ kind: "yesno", passIf: true }, false)).toBe("fail");
  const staff = { kind: "number", unit: "employees", min: 0, max: 500, op: "<", threshold: 250 } as const;
  expect(statusFromAnswer(staff, 8)).toBe("pass");
  expect(statusFromAnswer(staff, 300)).toBe("fail");
  expect(statusFromAnswer(staff, "12")).toBe("pass");
  const choice: ClientInput = { kind: "choice", options: [{ label: "Yes", status: "pass" }, { label: "In progress", status: "unclear" }] };
  expect(statusFromAnswer(choice, "In progress")).toBe("unclear");
  expect(statusFromAnswer(choice, "Something else")).toBeNull();
  expect(statusFromAnswer({ kind: "text", placeholder: null }, "anything")).toBeNull();
  expect(statusFromAnswer({ kind: "yesno", passIf: true }, null)).toBeNull();
});

test("answers update the rules and the recommendation, free and client-side", async () => {
  const v = await buildVerdict("eic-challenge-smart-cities", "https://sample.example");
  expect(v.recommendation).toBe("apply_with_fixes");
  const yes = applyAnswers(v, { q1: 7 }); // TRL 7 >= 6 settles the only unclear rule
  expect(yes.recommendation).toBe("apply");
  expect(yes.changed).toBe(true);
  expect(yes.rules.find((r) => r.ask?.id === "q1")?.originalStatus).toBe("unclear");
  const no = applyAnswers(v, { q1: 4 });
  expect(no.recommendation).toBe("dont_apply");
  expect(applyAnswers(v, {}).changed).toBe(false);
});
