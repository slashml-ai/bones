import http from "node:http";
import {
  createBonesRequestHandler,
  SlidingWindowRateLimiter,
} from "../../../packages/bones-core/src/index.js";
import { grimoireManifest } from "../../grimoire-crew/src/manifest.js";
import { necromancerManifest } from "../../necromancer-crew/src/manifest.js";
import { createSwarmRequestHandler } from "../../swarm-warroom/src/server.js";

export interface GatewayOptions {
  apiKey?: string;
  baseUrl?: string;
  maxRunsPerHour?: number;
}

/**
 * Unified single-port public production gateway serving all three Bones workbenches
 * under one rate-limited HTTPS URL:
 *   /            -> Legion Swarm (10-Agent Concurrent Warroom + Live Vault Inspector)
 *   /necromancer -> Necromancer Crew (5-Stage Engineering + Sandbox CI)
 *   /grimoire    -> Grimoire Crew (5-Stage Regulated Compliance)
 *   /healthz     -> Readiness JSON
 */
export function createBonesGatewayServer(options: GatewayOptions = {}): http.Server {
  const maxRuns = options.maxRunsPerHour ?? Number(process.env.RATE_LIMIT_RUNS_PER_HOUR ?? 10);
  const sharedRunLimiter = new SlidingWindowRateLimiter({
    maxHits: maxRuns,
    windowMs: 60 * 60 * 1000,
  });

  const swarmHandler = createSwarmRequestHandler({
    apiKey: options.apiKey,
    baseUrl: options.baseUrl,
    gatewayMode: true,
    runRateLimiter: sharedRunLimiter,
  });
  const necromancerHandler = createBonesRequestHandler(necromancerManifest, {
    apiKey: options.apiKey,
    baseUrl: options.baseUrl,
    basePath: "/necromancer",
    rateLimiter: sharedRunLimiter,
  });
  const grimoireHandler = createBonesRequestHandler(grimoireManifest, {
    apiKey: options.apiKey,
    baseUrl: options.baseUrl,
    basePath: "/grimoire",
    rateLimiter: sharedRunLimiter,
  });

  return http.createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const pathname = url.pathname;

    if (req.method === "GET" && pathname === "/healthz") {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      res.end(
        JSON.stringify({
          ok: true,
          apps: ["swarm-warroom", "necromancer-crew", "grimoire-crew"],
          routes: {
            swarm: "/",
            necromancer: "/necromancer",
            grimoire: "/grimoire",
          },
          rateLimitRunsPerHour: maxRuns,
        }),
      );
      return;
    }

    if (pathname === "/necromancer" || pathname.startsWith("/necromancer/")) {
      const subPath = pathname.slice("/necromancer".length) || "/";
      await necromancerHandler(req, res, subPath);
      return;
    }

    if (pathname === "/grimoire" || pathname.startsWith("/grimoire/")) {
      const subPath = pathname.slice("/grimoire".length) || "/";
      await grimoireHandler(req, res, subPath);
      return;
    }

    await swarmHandler(req, res, pathname);
  });
}

const isMain = process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url;
if (isMain) {
  const port = Number(process.env.PORT ?? 8080);
  const host = process.env.HOST ?? "0.0.0.0";
  const server = createBonesGatewayServer();
  server.listen(port, host, () => {
    console.log(`[bones-gateway] Unified public demo running on http://${host}:${port} (/, /necromancer, /grimoire, /healthz)`);
  });
}
