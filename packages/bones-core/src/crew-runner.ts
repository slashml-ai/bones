import { SlashMLAPIError } from "@slashml/memory";
import { BonesMemoryService, naiveKeywordSearch } from "./memory.js";
import { LocalSqliteBaseline } from "./sqlite-baseline.js";
import { estimateTokens, TelemetryTracker } from "./telemetry.js";
import type {
  AgentRoleSpec,
  CrewActionRequest,
  CrewActionResponse,
  DomainManifest,
  SqliteComparison,
} from "./types.js";

/** Config-driven multi-agent Crew runner shared by every Bones application. */
export class CrewRunner {
  private readonly manifest: DomainManifest;
  private readonly tracker: TelemetryTracker;
  private readonly sqliteBaseline: LocalSqliteBaseline;

  constructor(
    manifest: DomainManifest,
    tracker = new TelemetryTracker(),
    sqliteBaseline = new LocalSqliteBaseline(),
  ) {
    this.manifest = manifest;
    this.tracker = tracker;
    this.sqliteBaseline = sqliteBaseline;
  }

  public getTelemetry() {
    return this.tracker.summary();
  }

  public getTracker() {
    return this.tracker;
  }

  public resetLocalSession(): {
    localChatCleared: true;
    sqliteComparison: SqliteComparison;
    telemetry: ReturnType<TelemetryTracker["summary"]>;
  } {
    const sqliteComparison = this.sqliteBaseline.resetFreshContainer();
    this.tracker.record({
      operation: "session_reset",
      roleId: "system",
      accessMode: "system",
      namespace: this.manifest.defaultNamespacePrefix,
      latencyMs: 0,
      ok: true,
      detail: "Wiped local SQLite DB (0 rows) to simulate fresh container; shared / ml cloud vault preserved",
    });
    return { localChatCleared: true, sqliteComparison, telemetry: this.tracker.summary() };
  }

  public resolveRole(roleId: string): AgentRoleSpec {
    const found = this.manifest.roles.find((r) => r.id === roleId);
    if (!found) {
      throw new Error(`Unknown Crew role "${roleId}". Expected one of: ${this.manifest.roles.map((r) => r.id).join(", ")}`);
    }
    return found;
  }

  private rawBaselineTokens(): number {
    const codeText = (this.manifest.codeFixtures ?? []).map((f) => `${f.path}\n${f.code}`).join("\n");
    const memText = (this.manifest.memoryFixtures ?? []).map((m) => m.content).join("\n");
    return estimateTokens(`${codeText}\n${memText}`);
  }

  public async execute(
    req: CrewActionRequest,
    apiKey: string,
    baseUrl?: string,
  ): Promise<CrewActionResponse> {
    const role = this.resolveRole(req.roleId);
    const namespace = (req.namespace || `${this.manifest.defaultNamespacePrefix}_demo`).trim();

    if (!apiKey) {
      return {
        ok: false,
        action: req.action,
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs: 0,
        statusCode: 401,
        error:
          "Missing SLASHML_API_KEY. Paste your free key from https://app.slashml.ai into the header or set SLASHML_API_KEY in .env.",
        telemetry: this.tracker.summary(),
      };
    }

    const memory = new BonesMemoryService({ apiKey, baseUrl, tracker: this.tracker });
    const input = (req.input ?? "").trim();
    let sqliteComparison: SqliteComparison | undefined;

    try {
      switch (req.action) {
        case "seed": {
          const started = performance.now();
          sqliteComparison = this.sqliteBaseline.seed(
            this.manifest.codeFixtures ?? [],
            this.manifest.memoryFixtures ?? [],
          );
          await memory.registerRoles(this.manifest.roles, namespace);
          const writer = this.manifest.roles.find((r) => r.accessMode === "read_write") ?? role;
          const summary: Record<string, unknown> = {
            rolesRegistered: this.manifest.roles.map((r) => ({ id: r.id, accessMode: r.accessMode })),
          };
          if (this.manifest.codeFixtures?.length) {
            summary.code = await memory.indexCodeSymbols(this.manifest.codeFixtures, writer, namespace);
          }
          if (this.manifest.memoryFixtures?.length) {
            summary.memories = await memory.seedMemories(this.manifest.memoryFixtures, writer, namespace);
          }
          return {
            ok: true,
            action: req.action,
            roleId: writer.id,
            accessMode: writer.accessMode,
            namespace,
            latencyMs: Number((performance.now() - started).toFixed(2)),
            data: summary,
            sqliteComparison,
            telemetry: this.tracker.summary(),
          };
        }

        case "find_bug": {
          const query = req.stackTrace ? `${input}\n${req.stackTrace}` : input;
          const naiveBaseline = naiveKeywordSearch(this.manifest.codeFixtures ?? [], query);
          sqliteComparison = this.sqliteBaseline.searchCode(query);
          const res = await memory.searchMemories(query, role, namespace, {
            topK: req.topK ?? 5,
            filters: { kind: "code_symbol" },
            rawBaselineTokens: this.rawBaselineTokens(),
            operationLabel: "find_bug_candidates",
          });
          return {
            ok: true,
            action: req.action,
            roleId: role.id,
            accessMode: role.accessMode,
            namespace,
            latencyMs: Number(res.latencyMs.toFixed(2)),
            data: res.data,
            naiveBaseline,
            sqliteComparison,
            telemetry: this.tracker.summary(),
          };
        }

        case "search": {
          sqliteComparison = this.sqliteBaseline.searchMemory(input);
          const res = await memory.searchMemories(input, role, namespace, {
            topK: req.topK ?? 5,
            rawBaselineTokens: this.rawBaselineTokens(),
          });
          return {
            ok: true,
            action: req.action,
            roleId: role.id,
            accessMode: role.accessMode,
            namespace,
            latencyMs: Number(res.latencyMs.toFixed(2)),
            data: res.data,
            sqliteComparison,
            telemetry: this.tracker.summary(),
          };
        }

        case "add_memory": {
          sqliteComparison = this.sqliteBaseline.writeMemory(role.id, role.accessMode, input);
          const res = await memory.addMemory(input, role, namespace, { app: this.manifest.appId }, req.redactPolicy);
          return {
            ok: true,
            action: req.action,
            roleId: role.id,
            accessMode: role.accessMode,
            namespace,
            latencyMs: Number(res.latencyMs.toFixed(2)),
            data: res.data,
            sqliteComparison,
            telemetry: this.tracker.summary(),
          };
        }

        case "supersede_policy": {
          sqliteComparison = this.sqliteBaseline.writeMemory(
            role.id,
            role.accessMode,
            input,
            "policy_reversal",
          );
          const res = await memory.checkGuardrails(input, role, namespace, true);
          return {
            ok: true,
            action: req.action,
            roleId: role.id,
            accessMode: role.accessMode,
            namespace,
            latencyMs: Number(res.latencyMs.toFixed(2)),
            data: res.data,
            sqliteComparison,
            telemetry: this.tracker.summary(),
          };
        }

        case "redact": {
          sqliteComparison = this.sqliteBaseline.storeUnredactedPayload(input);
          const res = await memory.redactText(input, role, namespace, req.redactPolicy);
          return {
            ok: true,
            action: req.action,
            roleId: role.id,
            accessMode: role.accessMode,
            namespace,
            latencyMs: Number(res.latencyMs.toFixed(2)),
            data: res.data,
            sqliteComparison,
            telemetry: this.tracker.summary(),
          };
        }

        case "intervene": {
          sqliteComparison = this.sqliteBaseline.checkGuardrails(input);
          const res = await memory.checkGuardrails(input, role, namespace, false);
          return {
            ok: true,
            action: req.action,
            roleId: role.id,
            accessMode: role.accessMode,
            namespace,
            latencyMs: Number(res.latencyMs.toFixed(2)),
            data: res.data,
            sqliteComparison,
            telemetry: this.tracker.summary(),
          };
        }

        case "forget":
        case "purge": {
          sqliteComparison = this.sqliteBaseline.deleteMatching(input);
          const res = await memory.forgetTarget(input, role, namespace, {
            purge: req.action === "purge",
          });
          return {
            ok: true,
            action: req.action,
            roleId: role.id,
            accessMode: role.accessMode,
            namespace,
            latencyMs: Number(res.latencyMs.toFixed(2)),
            data: res.data,
            sqliteComparison,
            telemetry: this.tracker.summary(),
          };
        }
      }
    } catch (err) {
      const statusCode = err instanceof SlashMLAPIError ? err.statusCode : 500;
      return {
        ok: false,
        action: req.action,
        roleId: role.id,
        accessMode: role.accessMode,
        namespace,
        latencyMs: 0,
        statusCode,
        sqliteComparison,
        error: err instanceof Error ? err.message : String(err),
        telemetry: this.tracker.summary(),
      };
    }
  }
}
