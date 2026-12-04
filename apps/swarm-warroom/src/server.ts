import http from "node:http";
import {
  extractClientIp,
  resolveLlmConfig,
  SlidingWindowRateLimiter,
} from "../../../packages/bones-core/src/index.js";
import { SWARM_AGENTS } from "./manifest.js";
import {
  mutateSwarmVault,
  querySwarmVault,
  runParallelSwarm,
  type SwarmMode,
  type VaultActionKind,
} from "./swarm-engine.js";
import { renderSwarmWarroomHtml } from "./warroom-html.js";

const MAX_BODY_BYTES = 128 * 1024;

function sendJson(
  res: http.ServerResponse,
  status: number,
  body: unknown,
  extraHeaders: Record<string, string> = {},
): void {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

async function readJsonBody<T>(req: http.IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) throw new Error("Request body exceeds limit");
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString("utf-8").trim();
  return (raw ? JSON.parse(raw) : {}) as T;
}

export interface SwarmServerOptions {
  apiKey?: string;
  baseUrl?: string;
  gatewayMode?: boolean;
  maxRunsPerHour?: number;
  runRateLimiter?: SlidingWindowRateLimiter;
  vaultRateLimiter?: SlidingWindowRateLimiter;
}

export function createSwarmRequestHandler(options: SwarmServerOptions = {}) {
  const envApiKey = options.apiKey ?? process.env.SLASHML_API_KEY ?? "";
  const baseUrl = options.baseUrl ?? process.env.SLASHML_BASE_URL ?? undefined;
  const llm = resolveLlmConfig();
  const maxRuns = options.maxRunsPerHour ?? Number(process.env.RATE_LIMIT_RUNS_PER_HOUR ?? 12);
  const runLimiter =
    options.runRateLimiter ??
    new SlidingWindowRateLimiter({ maxHits: maxRuns, windowMs: 60 * 60 * 1000 });
  const vaultLimiter =
    options.vaultRateLimiter ??
    new SlidingWindowRateLimiter({ maxHits: 120, windowMs: 60 * 60 * 1000 });

  return async (req: http.IncomingMessage, res: http.ServerResponse, overridePathname?: string): Promise<void> => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      const pathname = overridePathname ?? url.pathname;
      const clientIp = extractClientIp(req);

      if (req.method === "GET" && (pathname === "/" || pathname === "")) {
        const html = renderSwarmWarroomHtml({
          hasServerApiKey: Boolean(envApiKey),
          hasLlmApiKey: Boolean(llm.apiKey),
          llmModel: llm.model,
          gatewayMode: Boolean(options.gatewayMode),
        });
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(html);
        return;
      }
      if (req.method === "GET" && pathname === "/api/config") {
        sendJson(res, 200, {
          appId: "swarm-warroom",
          name: "Legion Swarm",
          agentCount: SWARM_AGENTS.length,
          agents: SWARM_AGENTS,
          hasServerApiKey: Boolean(envApiKey),
          hasLlmApiKey: Boolean(llm.apiKey),
          llmModel: llm.model,
          gatewayMode: Boolean(options.gatewayMode),
        });
        return;
      }
      if (req.method === "POST" && pathname === "/api/swarm/vault/query") {
        const body = await readJsonBody<{ mode?: SwarmMode; namespace?: string; query?: string }>(req);
        const mode: SwarmMode = body.mode === "local" ? "local" : "slashml";
        const namespace = String(body.namespace ?? "").trim();
        const headerKey = String(req.headers["x-slashml-api-key"] ?? "").trim();
        const effectiveKey = headerKey || envApiKey;
        if (!namespace) {
          sendJson(res, 400, { ok: false, error: "namespace is required" });
          return;
        }
        if (mode === "slashml" && !effectiveKey) {
          sendJson(res, 401, { ok: false, error: "Missing SLASHML_API_KEY." });
          return;
        }
        if (!headerKey) {
          const rl = vaultLimiter.check(`vault:${clientIp}`);
          if (!rl.allowed) {
            sendJson(res, 429, { ok: false, error: "Vault query rate limit reached.", retryAfterSec: rl.resetInSec }, { "Retry-After": String(rl.resetInSec) });
            return;
          }
        }
        const result = await querySwarmVault({
          mode,
          namespace,
          query: String(body.query ?? ""),
          apiKey: effectiveKey,
          baseUrl,
        });
        sendJson(res, 200, { ok: true, ...result });
        return;
      }
      if (req.method === "POST" && pathname === "/api/swarm/vault/action") {
        const body = await readJsonBody<{
          mode?: SwarmMode;
          namespace?: string;
          action?: VaultActionKind;
          memoryId?: string;
          undoToken?: string;
          reason?: string;
        }>(req);
        const mode: SwarmMode = body.mode === "local" ? "local" : "slashml";
        const namespace = String(body.namespace ?? "").trim();
        const action = String(body.action ?? "").trim() as VaultActionKind;
        const headerKey = String(req.headers["x-slashml-api-key"] ?? "").trim();
        const effectiveKey = headerKey || envApiKey;
        if (!namespace) {
          sendJson(res, 400, { ok: false, error: "namespace is required" });
          return;
        }
        if (!["forget", "undo", "purge", "refresh"].includes(action)) {
          sendJson(res, 400, { ok: false, error: "action must be forget, undo, purge, or refresh" });
          return;
        }
        if (mode === "slashml" && !effectiveKey) {
          sendJson(res, 401, { ok: false, error: "Missing SLASHML_API_KEY." });
          return;
        }
        if (!headerKey) {
          const rl = vaultLimiter.check(`vault:${clientIp}`);
          if (!rl.allowed) {
            sendJson(res, 429, { ok: false, error: "Vault action rate limit reached.", retryAfterSec: rl.resetInSec }, { "Retry-After": String(rl.resetInSec) });
            return;
          }
        }
        const result = await mutateSwarmVault({
          mode,
          namespace,
          action,
          memoryId: body.memoryId,
          undoToken: body.undoToken,
          reason: body.reason,
          apiKey: effectiveKey,
          baseUrl,
        });
        sendJson(res, 200, { ok: true, ...result });
        return;
      }
      if (req.method === "POST" && pathname === "/api/swarm/run") {
        const body = await readJsonBody<{ mode?: SwarmMode; crisisPrompt?: string; namespace?: string }>(req);
        const mode: SwarmMode = body.mode === "local" ? "local" : "slashml";
        const headerKey = String(req.headers["x-slashml-api-key"] ?? "").trim();
        const effectiveKey = headerKey || envApiKey;

        if (mode === "slashml" && !effectiveKey) {
          sendJson(res, 401, { ok: false, error: "Missing SLASHML_API_KEY." });
          return;
        }
        if (!llm.apiKey) {
          sendJson(res, 401, { ok: false, error: "Missing AZURE_OPENAI_API_KEY / OPENAI_API_KEY." });
          return;
        }
        if (!headerKey) {
          const rl = runLimiter.check(`swarm:${clientIp}`);
          if (!rl.allowed) {
            sendJson(
              res,
              429,
              {
                ok: false,
                error: `Public sandbox limit reached (${rl.limit}/hr per IP). Retry in ${Math.ceil(rl.resetInSec / 60)} min or paste your own free SLASHML_API_KEY from app.slashml.ai in Settings.`,
                retryAfterSec: rl.resetInSec,
              },
              { "Retry-After": String(rl.resetInSec) },
            );
            return;
          }
        }

        res.writeHead(200, {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        });

        const emit = (event: string, payload: Record<string, unknown>) => {
          if (res.writableEnded) return;
          res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
        };

        try {
          await runParallelSwarm({
            mode,
            crisisPrompt: body.crisisPrompt,
            namespace: body.namespace,
            apiKey: effectiveKey,
            baseUrl,
            llm,
            emit,
          });
        } catch (err) {
          emit("error", { error: err instanceof Error ? err.message : String(err) });
        } finally {
          if (!res.writableEnded) res.end();
        }
        return;
      }
      sendJson(res, 404, { ok: false, error: "Not found" });
    } catch (err) {
      if (!res.headersSent) {
        sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : String(err) });
      } else {
        res.end();
      }
    }
  };
}

export function createSwarmWarroomServer(options: SwarmServerOptions = {}): http.Server {
  const handler = createSwarmRequestHandler(options);
  return http.createServer((req, res) => {
    void handler(req, res);
  });
}

// Start standalone when invoked directly
const isMain = process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url;
if (isMain) {
  const port = Number(process.env.PORT ?? 4013);
  const server = createSwarmWarroomServer();
  server.listen(port, () => {
    console.log(`[swarm-warroom] Legion 10-Agent Parallel Swarm running on http://localhost:${port}`);
  });
}
