import { expect, test } from "vitest";
import { cliEnv } from "@/lib/llm";

test("the local CLI never gets the API key, so it runs on the Claude Code login", () => {
  const env = cliEnv({ ANTHROPIC_API_KEY: "sk-ant-x", ANTHROPIC_AUTH_TOKEN: "t", ANTHROPIC_MODEL: "claude-sonnet-5-5", PATH: "/bin", HOME: "/h" });
  expect(env).toEqual({ ANTHROPIC_MODEL: "claude-sonnet-5-5", PATH: "/bin", HOME: "/h" });
});
