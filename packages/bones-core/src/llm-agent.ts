import fs from "node:fs";
import path from "node:path";
import { BonesMemoryService } from "./memory.js";
import { LocalSqliteBaseline } from "./sqlite-baseline.js";
import { TelemetryTracker } from "./telemetry.js";
import type {
  AgentRoleSpec,
  AgentRunResult,
  AgentToolTrace,
  DomainManifest,
  SandboxTestReport,
} from "./types.js";

export interface LlmConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export function resolveLlmConfig(overrides: Partial<LlmConfig> = {}): LlmConfig {
  const apiKey = (
    overrides.apiKey ||
    process.env.LLM_API_KEY ||
    process.env.AZURE_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY ||
    ""
  ).trim();
  const baseUrl = (
    overrides.baseUrl ||
    process.env.LLM_BASE_URL ||
    process.env.AZURE_OPENAI_BASE_URL ||
    process.env.OPENAI_BASE_URL ||
    "https://api.openai.com/v1"
  )
    .trim()
    .replace(/\/+$/, "");
  const model = (
    overrides.model ||
    process.env.LLM_MODEL ||
    process.env.AZURE_OPENAI_MODEL ||
    process.env.OPENAI_MODEL ||
    "gpt-6.2-sol"
  ).trim();
  return { apiKey, baseUrl, model };
}

/** Resolve a manifest's repoRoot directory cleanly from either dist/ or source cwd. */
export function resolveRepoDir(repoRoot?: string): string | null {
  if (!repoRoot) return null;
  const candidates = [
    path.resolve(process.cwd(), repoRoot),
    path.resolve(process.cwd(), "..", repoRoot),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
      return dir;
    }
  }
  return null;
}

/** Real filesystem tools over a repository on disk (fair baseline for coding agents). */
export class RepoWorkspace {
  public readonly rootDir: string;

  constructor(rootDir: string) {
    this.rootDir = path.resolve(rootDir);
  }

  public listFiles(): string[] {
    const out: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "dist") {
          continue;
        }
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.isFile()) {
          out.push(path.relative(this.rootDir, full).replaceAll("\\", "/"));
        }
      }
    };
    walk(this.rootDir);
    return out.sort();
  }

  public readFile(relPath: string): string {
    const clean = relPath.replace(/^\/+/, "");
    const target = path.resolve(this.rootDir, clean);
    if (!target.startsWith(this.rootDir + path.sep)) {
      throw new Error(`Path outside repository: ${relPath}`);
    }
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
      return `File not found: ${relPath}`;
    }
    const lines = fs.readFileSync(target, "utf-8").split("\n");
    return lines.map((line, i) => `${i + 1}: ${line}`).join("\n");
  }

  public grepSearch(pattern: string, maxHits = 25): string[] {
    const needle = pattern.trim();
    if (!needle) return [];
    let regex: RegExp;
    try {
      regex = new RegExp(needle, "i");
    } catch {
      regex = new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    }
    const hits: string[] = [];
    for (const rel of this.listFiles()) {
      const full = path.join(this.rootDir, rel);
      const lines = fs.readFileSync(full, "utf-8").split("\n");
      for (let i = 0; i < lines.length; i++) {
        if (regex.test(lines[i])) {
          hits.push(`${rel}:${i + 1}: ${lines[i].trim()}`);
          if (hits.length >= maxHits) return hits;
        }
      }
    }
    return hits;
  }
}

export interface ToolDef {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

interface ResponseFunctionCall {
  type: "function_call";
  call_id: string;
  name: string;
  arguments: string;
}

export async function callResponsesApi(
  llm: LlmConfig,
  instructions: string,
  input: Array<Record<string, unknown>>,
  tools: ToolDef[],
): Promise<{
  text: string;
  toolCalls: ResponseFunctionCall[];
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}> {
  if (!llm.apiKey) {
    throw new Error(
      "Missing LLM API key. Set AZURE_OPENAI_API_KEY (or OPENAI_API_KEY) in the server environment.",
    );
  }
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (llm.baseUrl.includes("azure.com")) {
    headers["api-key"] = llm.apiKey;
  } else {
    headers["Authorization"] = `Bearer ${llm.apiKey}`;
  }

  const body: Record<string, unknown> = {
    model: llm.model,
    instructions,
    input,
    max_output_tokens: 1800,
  };
  if (/gpt-6|gpt-5|o1|o3|o4/i.test(llm.model)) {
    body.reasoning = { effort: "low" };
  }
  if (tools.length > 0) {
    body.tools = tools.map((t) => ({
      type: "function",
      name: t.function.name,
      description: t.function.description,
      parameters: t.function.parameters,
    }));
  }

  const resp = await fetch(`${llm.baseUrl}/responses`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const json = (await resp.json()) as Record<string, unknown>;
  if (!resp.ok) {
    const errObj = json.error as { message?: string } | undefined;
    throw new Error(`LLM HTTP ${resp.status}: ${errObj?.message || JSON.stringify(json).slice(0, 240)}`);
  }

  const output = (Array.isArray(json.output) ? json.output : []) as Array<Record<string, unknown>>;
  const toolCalls: ResponseFunctionCall[] = [];
  const textParts: string[] = [];

  for (const item of output) {
    if (item.type === "function_call") {
      toolCalls.push({
        type: "function_call",
        call_id: String(item.call_id ?? item.id ?? `call_${toolCalls.length}`),
        name: String(item.name ?? ""),
        arguments: typeof item.arguments === "string" ? item.arguments : JSON.stringify(item.arguments ?? {}),
      });
    } else if (item.type === "message" && Array.isArray(item.content)) {
      for (const part of item.content as Array<Record<string, unknown>>) {
        if (typeof part.text === "string") {
          textParts.push(part.text);
        }
      }
    }
  }

  const text =
    textParts.join("\n").trim() ||
    (typeof json.output_text === "string" ? json.output_text.trim() : "");

  const usage = (json.usage ?? {}) as {
    input_tokens?: number;
    output_tokens?: number;
    total_tokens?: number;
  };
  return {
    text,
    toolCalls,
    promptTokens: usage.input_tokens ?? 0,
    completionTokens: usage.output_tokens ?? 0,
    totalTokens: usage.total_tokens ?? (usage.input_tokens ?? 0) + (usage.output_tokens ?? 0),
  };
}

export type RaceEmitFn = (event: string, payload: Record<string, unknown>) => void;

/** Extract the first fenced TypeScript/JS code block from an LLM answer if present. */
export function extractCodeBlock(markdown: string): string | undefined {
  const m = markdown.match(/```(?:ts|typescript|js|javascript)?\n([\s\S]*?)```/i);
  return m?.[1]?.trim();
}


/** Accumulates live multi-stage metrics, traces, outputs, and sandbox reports for one side of the arena. */
export class SideAccumulator {
  public readonly side: "baseline" | "slashml";
  public readonly label: string;
  public readonly model: string;
  public readonly startedAt = performance.now();
  public toolCalls = 0;
  public promptTokens = 0;
  public completionTokens = 0;
  public totalTokens = 0;
  public readonly traces: AgentToolTrace[] = [];
  public readonly sections: string[] = [];
  public readonly sandboxReports: SandboxTestReport[] = [];
  public checks: Array<{ label: string; pass: boolean; detail: string }> = [];
  public error?: string;
  private readonly emit: RaceEmitFn;

  constructor(side: "baseline" | "slashml", label: string, model: string, emit: RaceEmitFn) {
    this.side = side;
    this.label = label;
    this.model = model;
    this.emit = emit;
  }

  public pushTrace(trace: Omit<AgentToolTrace, "turn"> & { turn?: number }): void {
    this.toolCalls += 1;
    const full: AgentToolTrace = {
      turn: trace.turn ?? this.toolCalls,
      tool: trace.tool,
      argsPreview: trace.argsPreview,
      resultPreview: trace.resultPreview,
      latencyMs: trace.latencyMs,
      status: trace.status,
      stageNum: trace.stageNum,
      stageTitle: trace.stageTitle,
      agentLabel: trace.agentLabel,
    };
    this.traces.push(full);
    this.emit("trace", {
      side: this.side,
      trace: full,
      toolCalls: this.toolCalls,
      totalTokens: this.totalTokens,
      wallMs: Math.round(performance.now() - this.startedAt),
    });
  }

  public addTokens(prompt: number, completion: number, total: number): void {
    this.promptTokens += prompt;
    this.completionTokens += completion;
    this.totalTokens += total;
  }

  public addSection(heading: string, text: string): void {
    if (text.trim()) {
      this.sections.push(`### ${heading}\n${text.trim()}`);
    }
  }

  public addSandboxReport(report: SandboxTestReport): void {
    this.sandboxReports.push(report);
    this.emit("sandbox_report", {
      side: this.side,
      report,
    });
  }

  public toResult(): AgentRunResult {
    const finalOutput = this.sections.join("\n\n");
    return {
      side: this.side,
      label: this.label,
      model: this.model,
      finalOutput,
      codePatch: extractCodeBlock(finalOutput),
      toolCalls: this.toolCalls,
      promptTokens: this.promptTokens,
      completionTokens: this.completionTokens,
      totalTokens: this.totalTokens,
      wallMs: Math.round(performance.now() - this.startedAt),
      traces: this.traces,
      checks: this.checks,
      sandboxReports: this.sandboxReports.length > 0 ? this.sandboxReports : undefined,
      error: this.error,
    };
  }
}

export async function runStageAgent(opts: {
  acc: SideAccumulator;
  stageNum: number;
  stageTitle: string;
  agentLabel: string;
  llm: LlmConfig;
  systemPrompt: string;
  userPrompt: string;
  tools: ToolDef[];
  executeTool: (
    name: string,
    args: Record<string, unknown>,
  ) => Promise<{ content: string; preview: string; status?: "ok" | "blocked" | "warn" }>;
  maxTurns?: number;
}): Promise<string> {
  const input: Array<Record<string, unknown>> = [{ role: "user", content: opts.userPrompt }];
  const maxTurns = opts.maxTurns ?? 5;
  let finalOutput = "";

  try {
    for (let turn = 1; turn <= maxTurns; turn++) {
      const res = await callResponsesApi(opts.llm, opts.systemPrompt, input, opts.tools);
      opts.acc.addTokens(res.promptTokens, res.completionTokens, res.totalTokens);

      if (res.toolCalls.length === 0) {
        finalOutput = res.text;
        break;
      }

      for (const tc of res.toolCalls) {
        input.push({
          type: "function_call",
          call_id: tc.call_id,
          name: tc.name,
          arguments: tc.arguments,
        });

        let parsedArgs: Record<string, unknown> = {};
        try {
          parsedArgs = tc.arguments ? JSON.parse(tc.arguments) : {};
        } catch {
          parsedArgs = {};
        }
        const t0 = performance.now();
        const out = await opts.executeTool(tc.name, parsedArgs);
        const latencyMs = Number((performance.now() - t0).toFixed(1));

        opts.acc.pushTrace({
          tool: tc.name,
          argsPreview: JSON.stringify(parsedArgs).slice(0, 120),
          resultPreview: out.preview.slice(0, 220),
          latencyMs,
          status: out.status ?? "ok",
          stageNum: opts.stageNum,
          stageTitle: opts.stageTitle,
          agentLabel: opts.agentLabel,
        });

        input.push({
          type: "function_call_output",
          call_id: tc.call_id,
          output: out.content,
        });
      }
    }

    if (!finalOutput) {
      const wrap = await callResponsesApi(opts.llm, opts.systemPrompt, input, []);
      opts.acc.addTokens(wrap.promptTokens, wrap.completionTokens, wrap.totalTokens);
      finalOutput = wrap.text;
    }
    return finalOutput;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    opts.acc.error = msg;
    return `Stage error: ${msg}`;
  }
}


export function buildSandboxFsTools(includeWrite: boolean): ToolDef[] {
  const tools: ToolDef[] = [
    {
      type: "function",
      function: {
        name: "list_files",
        description: "List all TypeScript source files in the repository sandbox.",
        parameters: { type: "object", properties: {} },
      },
    },
    {
      type: "function",
      function: {
        name: "grep_search",
        description: "Case-insensitive text/regex grep across all sandbox source files.",
        parameters: {
          type: "object",
          properties: { pattern: { type: "string", description: "Keyword or regex pattern" } },
          required: ["pattern"],
        },
      },
    },
    {
      type: "function",
      function: {
        name: "read_file",
        description: "Read a TypeScript file from the sandbox with line numbers.",
        parameters: {
          type: "object",
          properties: { path: { type: "string", description: "Relative path inside src/" } },
          required: ["path"],
        },
      },
    },
  ];
  if (includeWrite) {
    tools.push({
      type: "function",
      function: {
        name: "write_file",
        description: "Write complete updated TypeScript source code to a file in the sandbox workspace.",
        parameters: {
          type: "object",
          properties: {
            path: { type: "string", description: "Relative file path inside src/" },
            content: { type: "string", description: "Complete valid TypeScript source code for the file" },
          },
          required: ["path", "content"],
        },
      },
    });
  }
  return tools;
}


export interface LiveRaceContext {
  manifest: DomainManifest;
  apiKey: string;
  baseUrl?: string;
  llm: LlmConfig;
  tracker: TelemetryTracker;
  namespace: string;
  scenarioId: string;
  customPrompt?: string;
  emit: RaceEmitFn;
}

export interface DomainMissionContext extends LiveRaceContext {
  memory: BonesMemoryService;
  sqlite: LocalSqliteBaseline;
  writer: AgentRoleSpec;
  reader: AgentRoleSpec;
}

/**
 * Run a real, unscripted dual-agent race by seeding local SQLite + / ml Cloud Memory
 * and delegating domain workflow execution cleanly to `manifest.missionRunner`.
 */
export async function runLiveDualAgentRace(ctx: LiveRaceContext): Promise<{
  namespace: string;
  scenarioId: string;
  baseline: AgentRunResult;
  slashml: AgentRunResult;
  extraProof?: Record<string, unknown>;
}> {
  const { manifest, apiKey, baseUrl, tracker, namespace, emit } = ctx;
  if (!manifest.missionRunner) {
    throw new Error(`Manifest "${manifest.appId}" does not define a missionRunner.`);
  }
  const memory = new BonesMemoryService({ apiKey, baseUrl, tracker });
  const sqlite = new LocalSqliteBaseline();
  const writer = manifest.roles.find((r) => r.accessMode === "read_write") ?? manifest.roles[0];
  const reader = manifest.roles.find((r) => r.accessMode === "read_only") ?? manifest.roles[0];

  emit("status", {
    phase: "seeding",
    message: `Syncing crew roles & workspace fixtures into local SQLite and / ml (${namespace})...`,
  });
  sqlite.seed(manifest.codeFixtures ?? [], manifest.memoryFixtures ?? []);
  await memory.registerRoles(manifest.roles, namespace);
  if (manifest.codeFixtures?.length) {
    await memory.indexCodeSymbols(manifest.codeFixtures, writer, namespace);
  }
  if (manifest.memoryFixtures?.length) {
    await memory.seedMemories(manifest.memoryFixtures, writer, namespace);
  }

  return manifest.missionRunner({
    ...ctx,
    memory,
    sqlite,
    writer,
    reader,
  });
}
