import { spawn } from "node:child_process";
import os from "node:os";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import * as z from "zod/v4";

// Claude helper: one prompt in, JSON out, validated against a zod schema.
//
// Two backends, same result:
//   cli: the local Claude Code CLI (`claude -p --json-schema`), signed in as the developer.
//        For building on a laptop without an API key.
//   api: the Anthropic API with ANTHROPIC_API_KEY. For the deployed app.
// LLM_BACKEND picks one; by default it is "api" when ANTHROPIC_API_KEY is set, else "cli".

export class LlmRefusal extends Error {
  constructor(category: string | null) {
    super(`Claude declined the request${category ? ` (${category})` : ""}`);
    this.name = "LlmRefusal";
  }
}

export interface ExtractOptions {
  /** Model for this call only (e.g. Opus for a judgement); every other call keeps modelId(). */
  model?: string;
  system?: string;
  effort?: "low" | "medium" | "high";
  maxTokens?: number;
  timeoutMs?: number;
}

const DEFAULT_SYSTEM =
  "You extract structured data for a grant-screening tool. Use only facts stated in the text you are given. Never invent names, numbers, dates or quotes.";

/** The team plan sets claude-sonnet-5-5 in .env.example; override with ANTHROPIC_MODEL. */
export function modelId(): string {
  return process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
}

export function llmBackend(): "api" | "cli" {
  const b = process.env.LLM_BACKEND;
  if (b === "api" || b === "cli") return b;
  return process.env.ANTHROPIC_API_KEY ? "api" : "cli";
}

export async function extractJson<S extends z.ZodType>(prompt: string, schema: S, opts: ExtractOptions = {}): Promise<z.infer<S>> {
  return llmBackend() === "api" ? extractViaApi(prompt, schema, opts) : extractViaCli(prompt, schema, opts);
}

// ---------- api backend ----------

let client: Anthropic | null = null;

async function extractViaApi<S extends z.ZodType>(prompt: string, schema: S, opts: ExtractOptions): Promise<z.infer<S>> {
  client ??= new Anthropic();
  // Server-side fallback ("default") reruns a declined request on a fallback model inside the same call.
  const response = await client.beta.messages.parse(
    {
      model: opts.model ?? modelId(),
      max_tokens: opts.maxTokens ?? 16_000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: opts.system ?? DEFAULT_SYSTEM,
      messages: [{ role: "user", content: prompt }],
      output_config: { effort: opts.effort ?? "medium", format: betaZodOutputFormat(schema) },
    },
    { timeout: opts.timeoutMs ?? 90_000 },
  );

  if (response.stop_reason === "refusal") throw new LlmRefusal(response.stop_details?.category ?? null);
  if (response.stop_reason === "max_tokens") throw new Error("Claude's answer was cut off (max_tokens)");
  if (response.parsed_output == null) throw new Error("Claude's answer did not match the expected JSON shape");
  return response.parsed_output as z.infer<S>;
}

// ---------- cli backend ----------

/**
 * The environment for the local CLI, without ANTHROPIC_API_KEY or ANTHROPIC_AUTH_TOKEN. With either set, `claude -p`
 * uses it instead of the developer's Claude Code login (checked 3 Dec: an invalid key in the env makes the CLI fail
 * with "Invalid API key"), so a server that loaded the key from .env.local would bill the API on the "cli" backend.
 */
export function cliEnv(env: Record<string, string | undefined> = process.env): NodeJS.ProcessEnv {
  const out = { ...env } as NodeJS.ProcessEnv;
  delete out.ANTHROPIC_API_KEY;
  delete out.ANTHROPIC_AUTH_TOKEN;
  return out;
}

interface CliResult {
  type?: string;
  subtype?: string;
  is_error?: boolean;
  result?: string;
  structured_output?: unknown;
  stop_reason?: string;
}

async function extractViaCli<S extends z.ZodType>(prompt: string, schema: S, opts: ExtractOptions): Promise<z.infer<S>> {
  const jsonSchema = z.toJSONSchema(schema) as Record<string, unknown>;
  delete jsonSchema.$schema;

  // A lean, tool-less run: no project settings, no MCP servers, our own short system prompt.
  const args = [
    "-p",
    "--output-format", "json",
    "--json-schema", JSON.stringify(jsonSchema),
    "--model", opts.model ?? modelId(),
    "--effort", opts.effort ?? "medium",
    "--system-prompt", opts.system ?? DEFAULT_SYSTEM,
    "--tools", "",
    "--setting-sources", "",
    "--strict-mcp-config",
    "--no-session-persistence",
  ];

  const stdout = await new Promise<string>((resolve, reject) => {
    const child = spawn(process.env.CLAUDE_BIN || "claude", args, {
      cwd: os.tmpdir(),
      env: cliEnv(), // the Claude Code login, never the API key
      stdio: ["pipe", "pipe", "pipe"],
    });
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      reject(new Error(`Local Claude timed out after ${(opts.timeoutMs ?? 120_000) / 1000}s`));
    }, opts.timeoutMs ?? 120_000);
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("error", (e) => {
      clearTimeout(timer);
      reject(new Error(`Could not start the local Claude CLI (${e.message}). Install Claude Code or set LLM_BACKEND=api.`));
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0 && !out.trim()) reject(new Error(`Local Claude exited with code ${code}: ${err.slice(0, 400)}`));
      else resolve(out);
    });
    child.stdin.end(prompt);
  });

  let result: CliResult | undefined;
  for (const line of stdout.trim().split("\n").reverse()) {
    try {
      const parsed = JSON.parse(line) as CliResult;
      if (parsed.type === "result") {
        result = parsed;
        break;
      }
    } catch {
      // not a JSON line
    }
  }
  if (!result) throw new Error(`Local Claude returned no result: ${stdout.slice(0, 300)}`);
  if (result.stop_reason === "refusal") throw new LlmRefusal(null);
  if (result.is_error || result.subtype !== "success") {
    throw new Error(`Local Claude failed (${result.subtype ?? "error"}): ${(result.result ?? "").slice(0, 300)}`);
  }
  const parsed = schema.safeParse(result.structured_output);
  if (!parsed.success) throw new Error(`Claude's answer did not match the expected JSON shape: ${parsed.error.message.slice(0, 300)}`);
  return parsed.data as z.infer<S>;
}
