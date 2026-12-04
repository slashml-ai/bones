import http from "node:http";
import { CrewRunner } from "./crew-runner.js";
import { renderBonesWorkspaceHtml } from "./hud-html.js";
import {
  RepoWorkspace,
  resolveLlmConfig,
  resolveRepoDir,
  runLiveDualAgentRace,
} from "./llm-agent.js";
import { extractClientIp, SlidingWindowRateLimiter } from "./rate-limit.js";
import type { CrewActionRequest, DomainManifest, LiveRaceRequest } from "./types.js";

const MAX_BODY_BYTES = 256 * 1024;

function sendJson(res: http.ServerResponse, status: number, body: unknown, extraHeaders: Record<string, string> = {}): void {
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
    if (total > MAX_BODY_BYTES) {
      throw new Error("Request body exceeds 256 KiB limit");
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString("utf-8").trim();
  return (raw ? JSON.parse(raw) : {}) as T;
}

export interface BonesServerOptions {
  port?: number;
  apiKey?: string;
  baseUrl?: string;
  llmApiKey?: string;
  llmBaseUrl?: string;
  llmModel?: string;
  basePath?: string;
  maxRunsPerHour?: number;
  rateLimiter?: SlidingWindowRateLimiter;
}

/**
 * Shared HTTP request handler factory used by standalone Bones apps and the unified public gateway.
 */
export function createBonesRequestHandler(
  manifest: DomainManifest,
  options: BonesServerOptions = {},
): (req: http.IncomingMessage, res: http.ServerResponse, overridePathname?: string) => Promise<void> {
  const runner = new CrewRunner(manifest);
  const envApiKey = options.apiKey ?? process.env.SLASHML_API_KEY ?? "";
  const baseUrl = options.baseUrl ?? process.env.SLASHML_BASE_URL ?? undefined;
  const basePath = (options.basePath ?? "").replace(/\/+$/, "");
  const llmConfig = resolveLlmConfig({
    apiKey: options.llmApiKey,
    baseUrl: options.llmBaseUrl,
    model: options.llmModel,
  });
  const repoDir = resolveRepoDir(manifest.repoRoot);
  const repoWorkspace = repoDir ? new RepoWorkspace(repoDir) : null;
  const maxRuns = options.maxRunsPerHour ?? Number(process.env.RATE_LIMIT_RUNS_PER_HOUR ?? 12);
  const rateLimiter =
    options.rateLimiter ??
    new SlidingWindowRateLimiter({ maxHits: maxRuns, windowMs: 60 * 60 * 1000 });

  return async (req: http.IncomingMessage, res: http.ServerResponse, overridePathname?: string) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      const pathname = overridePathname ?? url.pathname;

      if (req.method === "GET" && (pathname === "/" || pathname === "")) {
        const html = renderBonesWorkspaceHtml(manifest, Boolean(envApiKey), {
          hasLlmApiKey: Boolean(llmConfig.apiKey),
          llmModel: llmConfig.model,
          repoFileCount: repoWorkspace ? repoWorkspace.listFiles().length : 0,
          basePath,
        });
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(html);
        return;
      }
      if (req.method === "GET" && pathname === "/api/config") {
        sendJson(res, 200, {
          manifest: { ...manifest, missionRunner: undefined },
          hasServerApiKey: Boolean(envApiKey),
          hasLlmApiKey: Boolean(llmConfig.apiKey),
          llmModel: llmConfig.model,
          repoFileCount: repoWorkspace ? repoWorkspace.listFiles().length : 0,
          basePath,
        });
        return;
      }
      if (req.method === "GET" && pathname === "/api/repo/files") {
        sendJson(res, 200, {
          available: Boolean(repoWorkspace),
          files: repoWorkspace ? repoWorkspace.listFiles() : [],
        });
        return;
      }
      if (req.method === "GET" && pathname === "/api/repo/file") {
        if (!repoWorkspace) {
          sendJson(res, 404, { ok: false, error: "No sample repository attached to this app" });
          return;
        }
        const rel = url.searchParams.get("path") ?? "";
        sendJson(res, 200, { ok: true, path: rel, content: repoWorkspace.readFile(rel) });
        return;
      }
      if (req.method === "GET" && pathname === "/api/telemetry") {
        sendJson(res, 200, runner.getTelemetry());
        return;
      }
      if (req.method === "POST" && pathname === "/api/reset-session") {
        sendJson(res, 200, runner.resetLocalSession());
        return;
      }
      if (req.method === "POST" && pathname === "/api/action") {
        const body = await readJsonBody<CrewActionRequest>(req);
        const headerKey = String(req.headers["x-slashml-api-key"] ?? "").trim();
        const effectiveKey = headerKey || envApiKey;
        const result = await runner.execute(body, effectiveKey, baseUrl);
        sendJson(res, result.ok ? 200 : result.statusCode ?? 400, result);
        return;
      }
      if (req.method === "POST" && pathname === "/api/live-race") {
        const body = await readJsonBody<LiveRaceRequest>(req);
        const headerKey = String(req.headers["x-slashml-api-key"] ?? "").trim();
        const effectiveKey = headerKey || envApiKey;
        if (!effectiveKey) {
          sendJson(res, 401, { ok: false, error: "Missing SLASHML_API_KEY." });
          return;
        }
        if (!llmConfig.apiKey) {
          sendJson(res, 401, { ok: false, error: "Missing AZURE_OPENAI_API_KEY / OPENAI_API_KEY." });
          return;
        }
        if (!headerKey) {
          const rl = rateLimiter.check(`${manifest.appId}:${extractClientIp(req)}`);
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

        const namespace =
          (body.namespace || `${manifest.defaultNamespacePrefix}_${Math.random().toString(36).slice(2, 8)}`).trim();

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
          const result = await runLiveDualAgentRace({
            manifest,
            apiKey: effectiveKey,
            baseUrl,
            llm: llmConfig,
            tracker: runner.getTracker(),
            namespace,
            scenarioId: body.scenarioId || "mission_5stage",
            customPrompt: body.customPrompt,
            emit,
          });
          emit("done", { ...result, telemetry: runner.getTelemetry() });
        } catch (err) {
          emit("error", { error: err instanceof Error ? err.message : String(err) });
        } finally {
          res.end();
        }
        return;
      }
      sendJson(res, 404, { ok: false, error: `Not found: ${req.method} ${pathname}` });
    } catch (err) {
      if (!res.headersSent) {
        sendJson(res, 400, {
          ok: false,
          error: err instanceof Error ? err.message : String(err),
        });
      } else {
        res.end();
      }
    }
  };
}

/** Shared HTTP server factory used by every standalone Bones application. */
export function createBonesServer(
  manifest: DomainManifest,
  options: BonesServerOptions = {},
): http.Server {
  const handler = createBonesRequestHandler(manifest, options);
  return http.createServer((req, res) => {
    void handler(req, res);
  });
}

/** Convenience launcher for CLI scripts. */
export function startBonesApp(manifest: DomainManifest, portEnvVar: string): http.Server {
  const port = Number(process.env[portEnvVar] || process.env.PORT || manifest.defaultPort);
  const server = createBonesServer(manifest);
  server.listen(port, () => {
    console.log(`[${manifest.appId}] running on http://localhost:${port}`);
  });
  return server;
}
