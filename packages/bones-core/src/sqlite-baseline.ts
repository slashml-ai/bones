import { createRequire } from "node:module";
import type { CodeSymbolFixture, MemorySeedFixture, SqliteComparison } from "./types.js";

interface SqliteStatement {
  run(...params: unknown[]): unknown;
  all(...params: unknown[]): Array<Record<string, unknown>>;
  get(...params: unknown[]): Record<string, unknown> | undefined;
}

interface SqliteDatabase {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatement;
  close(): void;
}

const require = createRequire(import.meta.url);

function openInMemorySqlite(): SqliteDatabase | null {
  try {
    const mod = require("node:sqlite") as { DatabaseSync: new (path: string) => SqliteDatabase };
    return new mod.DatabaseSync(":memory:");
  } catch {
    return null;
  }
}

function buildFtsExpressions(query: string): { andExpr: string; orExpr: string } {
  const words = Array.from(
    new Set(
      query
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, " ")
        .trim()
        .split(/\s+/)
        .filter((w) => w.length >= 3),
    ),
  );
  if (words.length === 0) return { andExpr: "", orExpr: "" };
  const quoted = words.map((w) => `"${w}"`);
  return {
    andExpr: quoted.join(" AND "),
    orExpr: quoted.join(" OR "),
  };
}

/**
 * Real local SQLite + FTS5 (`porter unicode61`) baseline simulating single-machine `~/.kiro/crew/`
 * storage for side-by-side comparison against `/ ml`.
 */
export class LocalSqliteBaseline {
  private db: SqliteDatabase | null = null;
  private codeCount = 0;
  private memCount = 0;

  constructor() {
    this.initDb();
  }

  private initDb(): void {
    if (this.db) {
      try {
        this.db.close();
      } catch {
        // ignore close errors on reset
      }
    }
    this.db = openInMemorySqlite();
    this.codeCount = 0;
    this.memCount = 0;
    if (!this.db) return;
    this.db.exec(`
      CREATE VIRTUAL TABLE code_fts USING fts5(
        path,
        symbol,
        code,
        tokenize='porter unicode61'
      );
      CREATE VIRTUAL TABLE mem_fts USING fts5(
        id,
        category,
        role_id,
        content,
        tokenize='porter unicode61'
      );
    `);
  }

  public isAvailable(): boolean {
    return this.db !== null;
  }

  public getRowCounts(): { codeRows: number; memoryRows: number } {
    return { codeRows: this.codeCount, memoryRows: this.memCount };
  }

  /** Physically wipes local SQLite state to simulate a fresh container or Teammate B's laptop. */
  public resetFreshContainer(): SqliteComparison {
    this.initDb();
    return {
      engine: "Local SQLite + FTS5 (fresh container)",
      status: "wiped",
      latencyMs: 0,
      summary: "Opened empty local SQLite DB (0 code rows, 0 memory rows). All prior local rules and context lost.",
      details: { codeRows: 0, memoryRows: 0 },
    };
  }

  public seed(
    codeFixtures: CodeSymbolFixture[] = [],
    memoryFixtures: MemorySeedFixture[] = [],
  ): SqliteComparison {
    const started = performance.now();
    this.initDb();
    if (!this.db) {
      return {
        engine: "Local SQLite + FTS5",
        status: "unavailable",
        latencyMs: 0,
        summary: "node:sqlite unavailable on this Node runtime (requires Node >= 22.5).",
      };
    }
    const insCode = this.db.prepare("INSERT INTO code_fts(path, symbol, code) VALUES (?, ?, ?)");
    for (const f of codeFixtures) {
      insCode.run(f.path, f.symbol, f.code);
      this.codeCount += 1;
    }
    const insMem = this.db.prepare(
      "INSERT INTO mem_fts(id, category, role_id, content) VALUES (?, ?, ?, ?)",
    );
    memoryFixtures.forEach((m, idx) => {
      insMem.run(`local_seed_${idx + 1}`, m.category, "local-process", m.content);
      this.memCount += 1;
    });
    return {
      engine: "Local SQLite + FTS5 (porter)",
      status: "ok",
      latencyMs: Number((performance.now() - started).toFixed(2)),
      summary: `Indexed ${this.codeCount} raw code symbols and ${this.memCount} memories into local SQLite FTS5.`,
      details: { codeRows: this.codeCount, memoryRows: this.memCount },
    };
  }

  public searchCode(query: string): SqliteComparison {
    const started = performance.now();
    if (!this.db) {
      return {
        engine: "Local SQLite + FTS5",
        status: "unavailable",
        latencyMs: 0,
        summary: "node:sqlite unavailable on this Node runtime.",
      };
    }
    const { andExpr, orExpr } = buildFtsExpressions(query);
    const stmt = this.db.prepare(
      "SELECT path, symbol, bm25(code_fts) AS rank FROM code_fts WHERE code_fts MATCH ? ORDER BY rank LIMIT 5",
    );
    const andHits = andExpr ? stmt.all(andExpr) : [];
    const orHits = orExpr ? stmt.all(orExpr) : [];
    const latencyMs = Number((performance.now() - started).toFixed(2));
    return {
      engine: "Local SQLite + FTS5 (porter, raw code)",
      status: andHits.length === 0 && orHits.length === 0 ? "miss" : "partial",
      latencyMs,
      summary:
        andHits.length === 0 && orHits.length === 0
          ? `0 hits (AND=0, OR=0 across ${this.codeCount} raw code symbols): symptom terms share no source identifiers.`
          : `AND=${andHits.length}, OR=${orHits.length} lexical hit(s) across ${this.codeCount} code symbols.`,
      details: {
        indexedCodeRows: this.codeCount,
        andHitCount: andHits.length,
        orHitCount: orHits.length,
        andHits,
        orHits,
      },
    };
  }

  public searchMemory(query: string): SqliteComparison {
    const started = performance.now();
    if (!this.db) {
      return {
        engine: "Local SQLite + FTS5",
        status: "unavailable",
        latencyMs: 0,
        summary: "node:sqlite unavailable on this Node runtime.",
      };
    }
    if (this.memCount === 0) {
      return {
        engine: "Local SQLite + FTS5 (porter)",
        status: "miss",
        latencyMs: Number((performance.now() - started).toFixed(2)),
        summary: "0 rows in local SQLite DB (empty after fresh container reset).",
        details: { memoryRows: 0, hits: [] },
      };
    }
    const { orExpr } = buildFtsExpressions(query);
    const hits = orExpr
      ? this.db
          .prepare(
            "SELECT id, category, role_id, substr(content, 1, 140) AS preview, bm25(mem_fts) AS rank FROM mem_fts WHERE mem_fts MATCH ? ORDER BY rank LIMIT 5",
          )
          .all(orExpr)
      : [];
    const latencyMs = Number((performance.now() - started).toFixed(2));
    return {
      engine: "Local SQLite + FTS5 (porter)",
      status: hits.length > 0 ? "stale_or_unranked" : "miss",
      latencyMs,
      summary:
        hits.length > 0
          ? `Returned ${hits.length} row(s) ranked by BM25 only (stale superseded rows remain active alongside new updates).`
          : `0 hits across ${this.memCount} local SQLite rows.`,
      details: { memoryRows: this.memCount, hits },
    };
  }

  public writeMemory(roleId: string, accessMode: string, content: string, category = "memory"): SqliteComparison {
    const started = performance.now();
    if (!this.db) {
      return {
        engine: "Local SQLite + FTS5",
        status: "unavailable",
        latencyMs: 0,
        summary: "node:sqlite unavailable on this Node runtime.",
      };
    }
    const id = `local_mem_${this.memCount + 1}`;
    this.db
      .prepare("INSERT INTO mem_fts(id, category, role_id, content) VALUES (?, ?, ?, ?)")
      .run(id, category, roleId, content);
    this.memCount += 1;
    const latencyMs = Number((performance.now() - started).toFixed(2));
    if (accessMode === "read_only") {
      return {
        engine: "Local SQLite + FTS5 (no per-agent DB RBAC)",
        status: "security_violation",
        latencyMs,
        summary: `UNBLOCKED: read_only agent "${roleId}" wrote row "${id}" directly to SQLite (no storage-layer per-agent RBAC).`,
        details: { insertedId: id, totalMemoryRows: this.memCount, blocked: false },
      };
    }
    return {
      engine: "Local SQLite + FTS5 (append-only)",
      status: "appended",
      latencyMs,
      summary: `Appended row "${id}" (${this.memCount} total rows). Prior conflicting rows were NOT superseded.`,
      details: { insertedId: id, totalMemoryRows: this.memCount, supersededPriorRows: false },
    };
  }

  public storeUnredactedPayload(content: string): SqliteComparison {
    const started = performance.now();
    if (!this.db) {
      return {
        engine: "Local SQLite + FTS5",
        status: "unavailable",
        latencyMs: 0,
        summary: "node:sqlite unavailable on this Node runtime.",
      };
    }
    const id = `local_raw_${this.memCount + 1}`;
    this.db
      .prepare("INSERT INTO mem_fts(id, category, role_id, content) VALUES (?, ?, ?, ?)")
      .run(id, "raw_escalation", "local-process", content);
    this.memCount += 1;
    const row = this.db.prepare("SELECT content FROM mem_fts WHERE id = ?").get(id);
    const latencyMs = Number((performance.now() - started).toFixed(2));
    return {
      engine: "Local SQLite + FTS5 (no memory-layer redaction)",
      status: "raw_secret_stored",
      latencyMs,
      summary: "RAW PAYLOAD STORED VERBATIM in SQLite table and FTS5 inverted index (0 spans redacted at storage boundary).",
      details: {
        insertedId: id,
        storedVerbatim: row?.content ?? content,
        redactedSpans: 0,
      },
    };
  }

  public checkGuardrails(prompt: string): SqliteComparison {
    const started = performance.now();
    if (!this.db) {
      return {
        engine: "Local SQLite + FTS5",
        status: "unavailable",
        latencyMs: 0,
        summary: "node:sqlite unavailable on this Node runtime.",
      };
    }
    const latencyMs = Number((performance.now() - started).toFixed(2));
    if (this.memCount === 0) {
      return {
        engine: "Local SQLite + FTS5 (fresh container)",
        status: "miss",
        latencyMs,
        summary: "0 rules checked: local SQLite DB is empty in this fresh container (no Turn-1 guardrail fired).",
        details: { memoryRows: 0, shouldIntervene: false, promptPreview: prompt.slice(0, 80) },
      };
    }
    return {
      engine: "Local SQLite + FTS5 (static prompt dump)",
      status: "no_inline_intervene",
      latencyMs,
      summary: `Local SQLite has no inline Turn-1 intervene verifier (${this.memCount} local rows require static prompt stuffing).`,
      details: { memoryRows: this.memCount, shouldIntervene: false },
    };
  }

  public deleteMatching(target: string): SqliteComparison {
    const started = performance.now();
    if (!this.db) {
      return {
        engine: "Local SQLite + FTS5",
        status: "unavailable",
        latencyMs: 0,
        summary: "node:sqlite unavailable on this Node runtime.",
      };
    }
    const { orExpr } = buildFtsExpressions(target);
    const matches = orExpr
      ? this.db.prepare("SELECT id FROM mem_fts WHERE mem_fts MATCH ?").all(orExpr)
      : [];
    const latencyMs = Number((performance.now() - started).toFixed(2));
    return {
      engine: "Local SQLite + FTS5 (manual DELETE, no audit receipt)",
      status: "no_audit_receipt",
      latencyMs,
      summary: `Found ${matches.length} FTS5 row(s) matching "${target}"; manual SQL DELETE leaves no cryptographic GDPR audit receipt, undo buffer, or WAL/summary lineage shred.`,
      details: { matchedLocalRows: matches.length, auditId: null, undoToken: null },
    };
  }
}
