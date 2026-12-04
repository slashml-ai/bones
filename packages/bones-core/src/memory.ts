import {
  DEFAULT_BASE_URL,
  SlashMLAPIError,
  SlashMLMemory,
  type RedactPolicy,
} from "@slashml/memory";
import { estimateTokens, TelemetryTracker } from "./telemetry.js";
import type {
  AgentRoleSpec,
  CodeSymbolFixture,
  MemorySeedFixture,
  NaiveMatch,
} from "./types.js";

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "that",
  "with",
  "when",
  "after",
  "from",
  "into",
  "have",
  "this",
  "they",
  "them",
  "their",
  "users",
  "user",
  "gets",
  "being",
]);

/** Lexical substring search over fixture source code for honest side-by-side comparison. */
export function naiveKeywordSearch(
  fixtures: CodeSymbolFixture[],
  query: string,
): NaiveMatch[] {
  const terms = Array.from(
    new Set(
      query
        .toLowerCase()
        .replace(/[^a-z0-9_\s]/g, " ")
        .split(/\s+/)
        .filter((t) => t.length >= 4 && !STOP_WORDS.has(t)),
    ),
  );
  if (terms.length === 0) return [];
  const matches: NaiveMatch[] = [];
  for (const sym of fixtures) {
    const haystack = `${sym.path}\n${sym.symbol}\n${sym.code}`.toLowerCase();
    const matchedTerms = terms.filter((t) => haystack.includes(t));
    if (matchedTerms.length > 0) {
      matches.push({ path: sym.path, symbol: sym.symbol, matchedTerms });
    }
  }
  return matches.sort((a, b) => b.matchedTerms.length - a.matchedTerms.length);
}

function countRedactedSpans(payload: Record<string, unknown>): number {
  for (const key of ["spans", "redactions", "redacted_spans", "matches"]) {
    const val = payload[key];
    if (Array.isArray(val)) return val.length;
  }
  if (typeof payload.redacted_count === "number") return payload.redacted_count;
  return 0;
}

export interface BonesMemoryConfig {
  apiKey: string;
  baseUrl?: string;
  tracker: TelemetryTracker;
}

/** Instrumented thin wrapper around @slashml/memory with real latency and token telemetry. */
export class BonesMemoryService {
  private readonly client: SlashMLMemory;
  private readonly tracker: TelemetryTracker;

  constructor(config: BonesMemoryConfig) {
    this.client = new SlashMLMemory({
      apiKey: config.apiKey,
      baseUrl: config.baseUrl ?? DEFAULT_BASE_URL,
    });
    this.tracker = config.tracker;
  }

  public async registerRoles(
    roles: AgentRoleSpec[],
    namespace: string,
  ): Promise<Array<Record<string, unknown>>> {
    const results: Array<Record<string, unknown>> = [];
    for (const role of roles) {
      const started = performance.now();
      try {
        const res = await this.client.configureAgent(role.id, {
          name: role.label,
          accessMode: role.accessMode,
          redactPolicy: role.redactPolicy,
          redactScope: role.redactScope,
        });
        this.tracker.record({
          operation: "configure_agent",
          roleId: role.id,
          accessMode: role.accessMode,
          namespace,
          latencyMs: performance.now() - started,
          ok: true,
          detail: `Configured ${role.id} (${role.accessMode}, ${String(role.redactPolicy)})`,
        });
        results.push(res);
      } catch (err) {
        const statusCode = err instanceof SlashMLAPIError ? err.statusCode : undefined;
        this.tracker.record({
          operation: "configure_agent",
          roleId: role.id,
          accessMode: role.accessMode,
          namespace,
          latencyMs: performance.now() - started,
          ok: false,
          statusCode,
          detail: err instanceof Error ? err.message : String(err),
        });
        throw err;
      }
    }
    return results;
  }

  public async addMemory(
    text: string,
    role: AgentRoleSpec,
    namespace: string,
    metadata: Record<string, unknown> = {},
    redactPolicy?: RedactPolicy,
  ): Promise<{ latencyMs: number; data: Record<string, unknown> }> {
    const started = performance.now();
    try {
      const data = await this.client.add(text, {
        userId: namespace,
        callerAgentId: role.id,
        redactPolicy: redactPolicy ?? role.redactPolicy,
        redactScope: role.redactScope,
        metadata,
      });
      const latencyMs = performance.now() - started;
      this.tracker.record({
        operation: "add_memory",
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: true,
        redactedSpans: countRedactedSpans(data),
        detail: `Stored memory (${estimateTokens(text)} tokens)`,
      });
      return { latencyMs, data };
    } catch (err) {
      const latencyMs = performance.now() - started;
      const statusCode = err instanceof SlashMLAPIError ? err.statusCode : undefined;
      this.tracker.record({
        operation: "add_memory",
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: false,
        statusCode,
        detail: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  public async searchMemories(
    query: string,
    role: AgentRoleSpec,
    namespace: string,
    options: {
      topK?: number;
      filters?: Record<string, unknown>;
      rawBaselineTokens?: number;
      operationLabel?: string;
    } = {},
  ): Promise<{ latencyMs: number; data: Record<string, unknown> }> {
    const started = performance.now();
    const operation = options.operationLabel ?? "search_memories";
    try {
      const data = await this.client.search(query, {
        userId: namespace,
        callerAgentId: role.id,
        redactPolicy: role.redactPolicy,
        redactScope: role.redactScope,
        topK: options.topK ?? 5,
        filters: options.filters,
      });
      const latencyMs = performance.now() - started;
      const retrievedTokens = estimateTokens(data.results ?? data);
      this.tracker.record({
        operation,
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: true,
        redactedSpans: countRedactedSpans(data),
        retrievedTokens,
        rawBaselineTokens: options.rawBaselineTokens ?? retrievedTokens,
        detail: `${operation} returned ${Array.isArray(data.results) ? data.results.length : 0} hit(s)`,
      });
      return { latencyMs, data };
    } catch (err) {
      const latencyMs = performance.now() - started;
      const statusCode = err instanceof SlashMLAPIError ? err.statusCode : undefined;
      this.tracker.record({
        operation,
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: false,
        statusCode,
        detail: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  public async indexCodeSymbols(
    symbols: CodeSymbolFixture[],
    role: AgentRoleSpec,
    namespace: string,
  ): Promise<{ latencyMs: number; indexedCount: number }> {
    const started = performance.now();
    for (const sym of symbols) {
      const content = [
        `File: ${sym.path} (${sym.lines})`,
        `Symbol: ${sym.symbol} [${sym.language}]`,
        `Behavior: ${sym.summary}`,
        sym.code,
      ].join("\n");
      await this.client.add(content, {
        userId: namespace,
        callerAgentId: role.id,
        metadata: {
          kind: "code_symbol",
          path: sym.path,
          symbol: sym.symbol,
          language: sym.language,
          lines: sym.lines,
        },
      });
    }
    const latencyMs = performance.now() - started;
    this.tracker.record({
      operation: "index_repository",
      roleId: role.id,
      accessMode: role.accessMode,
      namespace,
      latencyMs,
      ok: true,
      detail: `Indexed ${symbols.length} code symbol(s)`,
    });
    return { latencyMs, indexedCount: symbols.length };
  }

  public async seedMemories(
    fixtures: MemorySeedFixture[],
    role: AgentRoleSpec,
    namespace: string,
  ): Promise<{ latencyMs: number; seededCount: number }> {
    const started = performance.now();
    for (const item of fixtures) {
      await this.client.add(item.content, {
        userId: namespace,
        callerAgentId: role.id,
        metadata: { category: item.category, ...(item.metadata ?? {}) },
      });
    }
    const latencyMs = performance.now() - started;
    this.tracker.record({
      operation: "seed_memories",
      roleId: role.id,
      accessMode: role.accessMode,
      namespace,
      latencyMs,
      ok: true,
      detail: `Seeded ${fixtures.length} account memory record(s)`,
    });
    return { latencyMs, seededCount: fixtures.length };
  }

  public async redactText(
    text: string,
    role: AgentRoleSpec,
    namespace: string,
    redactPolicy?: RedactPolicy,
  ): Promise<{ latencyMs: number; data: Record<string, unknown> }> {
    const started = performance.now();
    const policy = redactPolicy ?? role.redactPolicy;
    try {
      const data = await this.client.redact(text, {
        redactPolicy: policy,
        callerAgentId: role.id,
      });
      const latencyMs = performance.now() - started;
      const spans = countRedactedSpans(data);
      this.tracker.record({
        operation: "redact_memory",
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: true,
        redactedSpans: spans,
        detail: `Redacted ${spans} span(s) using policy=${String(policy)}`,
      });
      return { latencyMs, data };
    } catch (err) {
      const latencyMs = performance.now() - started;
      const statusCode = err instanceof SlashMLAPIError ? err.statusCode : undefined;
      this.tracker.record({
        operation: "redact_memory",
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: false,
        statusCode,
        detail: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  public async checkGuardrails(
    prompt: string,
    role: AgentRoleSpec,
    namespace: string,
    commitWrites = false,
    sessionId?: string,
  ): Promise<{ latencyMs: number; data: Record<string, unknown> }> {
    const started = performance.now();
    const allowWrite = commitWrites && role.accessMode === "read_write";
    try {
      const data = await this.client.intervene(prompt, {
        hookEventName: "UserPromptSubmit",
        userId: namespace,
        sessionId: sessionId ?? `sess_${namespace}_${Date.now()}`,
        callerAgentId: role.id,
        commitWrites: allowWrite,
      });
      const latencyMs = performance.now() - started;
      const opName = commitWrites ? "supersede_policy" : "intervene_memory";
      const detail = commitWrites
        ? `write_action=${String(data.write_novelty_action ?? "NONE")} superseded=${String(data.superseded_memory_id ?? "none")}`
        : `action=${String(data.action ?? "SILENT")} confidence=${String(data.intervene_confidence ?? 0)}`;
      this.tracker.record({
        operation: opName,
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: true,
        retrievedTokens: estimateTokens(data),
        detail,
      });
      return { latencyMs, data };
    } catch (err) {
      const latencyMs = performance.now() - started;
      const statusCode = err instanceof SlashMLAPIError ? err.statusCode : undefined;
      this.tracker.record({
        operation: commitWrites ? "supersede_policy" : "intervene_memory",
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: false,
        statusCode,
        detail: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  public async checkPreToolUse(
    toolName: string,
    toolInput: Record<string, unknown>,
    role: AgentRoleSpec,
    namespace: string,
    sessionId?: string,
  ): Promise<{ latencyMs: number; data: Record<string, unknown> }> {
    const started = performance.now();
    try {
      const data = await this.client.intervene(
        {
          hookEventName: "PreToolUse",
          toolName,
          toolInput,
          userId: namespace,
          sessionId: sessionId ?? `pretool_${namespace}_${Date.now()}`,
          callerAgentId: role.id,
          commitWrites: false,
        },
        {
          hookEventName: "PreToolUse",
          toolName,
          toolInput,
          userId: namespace,
          sessionId: sessionId ?? `pretool_${namespace}_${Date.now()}`,
          callerAgentId: role.id,
          commitWrites: false,
        },
      );
      const latencyMs = performance.now() - started;
      this.tracker.record({
        operation: "pretool_intervene",
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: true,
        retrievedTokens: estimateTokens(data),
        detail: `PreToolUse(${toolName}) -> action=${String(data.action ?? "SILENT")} conf=${String(data.intervene_confidence ?? 0)}`,
      });
      return { latencyMs, data };
    } catch (err) {
      const latencyMs = performance.now() - started;
      const statusCode = err instanceof SlashMLAPIError ? err.statusCode : undefined;
      this.tracker.record({
        operation: "pretool_intervene",
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: false,
        statusCode,
        detail: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  public async undoForget(
    undoToken: string,
    role: AgentRoleSpec,
    namespace: string,
  ): Promise<{ latencyMs: number; data: Record<string, unknown> }> {
    const started = performance.now();
    try {
      const data = await this.client.undo(undoToken, { callerAgentId: role.id });
      const latencyMs = performance.now() - started;
      this.tracker.record({
        operation: "undo_forget",
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: true,
        detail: `Restored soft-forgotten record(s) via undo_token`,
      });
      return { latencyMs, data };
    } catch (err) {
      const latencyMs = performance.now() - started;
      const statusCode = err instanceof SlashMLAPIError ? err.statusCode : undefined;
      this.tracker.record({
        operation: "undo_forget",
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: false,
        statusCode,
        detail: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  public async forgetTarget(
    target: string,
    role: AgentRoleSpec,
    namespace: string,
    options: { reason?: string; purge?: boolean } = {},
  ): Promise<{ latencyMs: number; data: Record<string, unknown> }> {
    const started = performance.now();
    const purge = Boolean(options.purge);
    const reason = options.reason ?? "GDPR / client offboarding surgical erasure";
    const opName = purge ? "purge_memory" : "forget_memory";
    try {
      // Resolve exact scoped memory IDs inside `namespace` if `target` is an entity name / phrase
      const resolveMatchedIds = async (): Promise<string[]> => {
        const listed = await this.client.getAll({
          userId: namespace,
          callerAgentId: role.id,
        });
        const rows = Array.isArray(listed.results)
          ? (listed.results as Array<Record<string, unknown>>)
          : [];
        const needle = target.trim().toLowerCase();
        return rows
          .filter((r) => {
            const rid = String(r.id ?? "");
            const mem = String(r.memory ?? r.text ?? "").toLowerCase();
            return rid === target.trim() || (needle.length > 0 && mem.includes(needle));
          })
          .map((r) => String(r.id));
      };
      let matchedIds = await resolveMatchedIds();
      if (matchedIds.length === 0) {
        await new Promise((r) => setTimeout(r, 150));
        matchedIds = await resolveMatchedIds();
      }
      const targetIds = matchedIds.length > 0 ? matchedIds : [target.trim()];

      const receipts: Array<Record<string, unknown>> = [];
      let totalDeleted = 0;
      for (const mid of targetIds) {
        if (!mid) continue;
        const res = await this.client.forget(mid, {
          namespace,
          reason,
          purge,
          callerAgentId: role.id,
        });
        receipts.push(res);
        if (purge) {
          const pIds = Array.isArray(res.purged_ids) ? res.purged_ids.length : res.found ? 1 : 0;
          totalDeleted += pIds;
        } else if (typeof res.deleted_count === "number") {
          totalDeleted += res.deleted_count;
        }
      }
      const latencyMs = performance.now() - started;
      const data: Record<string, unknown> = {
        mode: purge ? "purge" : "forget",
        target,
        namespace,
        matchedIds: targetIds,
        deletedCount: totalDeleted,
        receipts,
      };
      this.tracker.record({
        operation: opName,
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: true,
        detail: `${purge ? "Irreversible GDPR purge" : "Reversible forget"} removed ${totalDeleted} record(s) for "${target.slice(0, 48)}"`,
      });
      return { latencyMs, data };
    } catch (err) {
      const latencyMs = performance.now() - started;
      const statusCode = err instanceof SlashMLAPIError ? err.statusCode : undefined;
      this.tracker.record({
        operation: opName,
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs,
        ok: false,
        statusCode,
        detail: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }
}
