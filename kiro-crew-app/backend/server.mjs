#!/usr/bin/env node
/**
 * / ml Kiro Observatory v1.0.0 - Production Native Kiro Crew Managed Backend
 *
 * Zero external dependencies (Node >= 20 built-ins only).
 *
 * Production Security & Reliability Controls:
 * - Binds strictly to 127.0.0.1:${PORT} assigned by Kiro Crew's backend supervisor.
 * - Verifies Kiro Crew `X-KiroCrew-Proxy: <ts>:<hmac-sha256>` via crypto.timingSafeEqual.
 * - Strict SSRF protection on baseUrl and alertWebhookUrl (HTTPS only, blocks loopback,
 *   link-local 169.254.0.0/16, RFC1918 private IPs, and non-allowlisted hosts).
 * - Immutable per-policy writer agent profiles (eliminates concurrent redaction race)
 *   with org-enforced minimum redaction policy floor (can tighten, never weaken).
 * - Durable owner-only (0600) ledger.json with atomic writes persisting undo_token queue,
 *   signed GDPR Art. 17 receipts, recurring-failure triage state, namespaces, circuit-breaker
 *   metrics, and a SHA-256 hash-chained operator audit log.
 * - Typed confirmation ("PURGE") + mandatory reason required for irreversible GDPR erasure.
 * - Circuit breaker (CLOSED / OPEN / HALF_OPEN) with explicit fail_closed (destructive tools)
 *   vs. fail_open (read-only tools) fallback and per-namespace rule cache.
 * - Live PreToolUse guardrail backtesting + inline redaction preview before promotion.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";

const APP_NAME = process.env.KIROCREW_APP_NAME || "slashml-bones-guardian";
const APP_VERSION = "1.0.0";
const PORT = Number(process.env.PORT || 4091);
const HOST = "127.0.0.1";
const PROXY_SECRET = process.env.KIROCREW_PROXY_SECRET || "";
const KIROCREW_HOME = process.env.KIROCREW_HOME || path.join(os.homedir(), ".kiro", "crew");
const STATE_DIR = path.join(KIROCREW_HOME, "apps-data", APP_NAME, "state");
const CONFIG_PATH = path.join(STATE_DIR, "config.json");
const LEDGER_PATH = path.join(STATE_DIR, "ledger.json");
const DEFAULT_BASE_URL = "https://api.slashml.ai";
const DEFAULT_NAMESPACE = "kirocrew-guardian";
const ALLOW_LOCAL_DEV_URLS = process.env.KIROCREW_ALLOW_LOCAL_SLASHML === "1";

const EXTRA_ALLOWED_HOSTS = new Set(
  String(process.env.SLASHML_ALLOWED_BASE_URLS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
);

const POLICY_RANK = {
  tier1_secrets: 1,
  soc2_coding: 2,
  enterprise_strict: 3,
};

// Immutable per-policy writer agents so concurrent requests never overwrite one shared agent's policy.
const WRITER_AGENT_FOR_POLICY = {
  tier1_secrets: {
    agentId: "guardian-writer-tier1",
    name: "Kiro Observatory Writer [tier1_secrets]",
    redactPolicy: "tier1_secrets",
  },
  soc2_coding: {
    agentId: "guardian-writer-soc2",
    name: "Kiro Observatory Writer [soc2_coding]",
    redactPolicy: "soc2_coding",
  },
  enterprise_strict: {
    agentId: "guardian-writer-strict",
    name: "Kiro Observatory Writer [enterprise_strict]",
    redactPolicy: "enterprise_strict",
  },
};

const registeredWriterKeys = new Set();
const inFlightWriterRegs = new Map();

// Circuit breaker & rolling latency telemetry
const circuitState = {
  status: "CLOSED", // CLOSED | OPEN | HALF_OPEN
  consecutiveFailures: 0,
  openedUntil: 0,
  lastError: "",
  lastErrorAt: null,
  lastSuccessAt: null,
};
const latencySamples = [];
const ruleCache = new Map(); // namespace -> { cachedAt, memories }

const DESTRUCTIVE_TOOL_RE =
  /(bash|shell|exec|terminal|write|edit|patch|delete|remove|rm|deploy|sql|db|migrate|restore|purge|kubectl|terraform|docker|curl|http_post)/i;

// =============================================================================
// VALIDATION & SSRF PROTECTION
// =============================================================================

function normalizeRedactPolicy(raw, fallback = "soc2_coding") {
  const candidate = String(raw || fallback).trim();
  return Object.prototype.hasOwnProperty.call(POLICY_RANK, candidate) ? candidate : fallback;
}

function enforceRedactionFloor(requestedRaw, floorRaw) {
  const floor = normalizeRedactPolicy(floorRaw, "soc2_coding");
  const requested = normalizeRedactPolicy(requestedRaw, floor);
  if (POLICY_RANK[requested] < POLICY_RANK[floor]) {
    return { effectivePolicy: floor, requestedPolicy: requested, floorPolicy: floor, clampedByFloor: true };
  }
  return { effectivePolicy: requested, requestedPolicy: requested, floorPolicy: floor, clampedByFloor: false };
}

function isPrivateOrBlockedHost(hostname) {
  const h = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
  if (!h) return true;
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal")) {
    return true;
  }
  const ipVersion = net.isIP(h);
  if (ipVersion === 4) {
    const parts = h.split(".").map(Number);
    const [a, b] = parts;
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 cloud metadata / link-local
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  }
  if (ipVersion === 6) {
    if (h === "::1" || h === "::" || h.startsWith("fc") || h.startsWith("fd") || h.startsWith("fe80")) {
      return true;
    }
    if (h.startsWith("::ffff:127.") || h.startsWith("::ffff:169.254.") || h.startsWith("::ffff:10.")) {
      return true;
    }
  }
  return false;
}

function validateBaseUrl(rawUrl) {
  const cleaned = String(rawUrl || "").trim().replace(/\/+$/, "");
  if (!cleaned) return { ok: true, url: DEFAULT_BASE_URL };
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    return { ok: false, error: "Invalid baseUrl format. Must be a valid HTTPS URL (e.g. https://api.slashml.ai)." };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: "baseUrl must not include embedded credentials." };
  }
  const hostLower = parsed.hostname.toLowerCase();
  if (ALLOW_LOCAL_DEV_URLS && (hostLower === "127.0.0.1" || hostLower === "localhost") && parsed.protocol === "http:") {
    return { ok: true, url: `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, "") };
  }
  if (parsed.protocol !== "https:") {
    return { ok: false, error: "SSRF protection: baseUrl must use https://." };
  }
  if (isPrivateOrBlockedHost(hostLower)) {
    return { ok: false, error: `SSRF protection: blocked private, loopback, or metadata host (${hostLower}).` };
  }
  const allowedSlashml = hostLower === "api.slashml.ai" || hostLower.endsWith(".slashml.ai");
  if (!allowedSlashml && !EXTRA_ALLOWED_HOSTS.has(hostLower)) {
    return {
      ok: false,
      error: `SSRF protection: host "${hostLower}" is not in the allowlist (*.slashml.ai or SLASHML_ALLOWED_BASE_URLS).`,
    };
  }
  return { ok: true, url: `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, "") };
}

function validateWebhookUrl(rawUrl) {
  const cleaned = String(rawUrl || "").trim();
  if (!cleaned) return { ok: true, url: "" };
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    return { ok: false, error: "Invalid alertWebhookUrl format." };
  }
  if (parsed.protocol !== "https:") {
    return { ok: false, error: "SSRF protection: alertWebhookUrl must use https://." };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: "alertWebhookUrl must not include embedded credentials." };
  }
  if (isPrivateOrBlockedHost(parsed.hostname)) {
    return { ok: false, error: `SSRF protection: blocked private or metadata webhook host (${parsed.hostname}).` };
  }
  return { ok: true, url: cleaned };
}

function isDestructiveTool(toolName) {
  return DESTRUCTIVE_TOOL_RE.test(String(toolName || ""));
}

// =============================================================================
// DURABLE OWNER-ONLY (0600) STATE & HASH-CHAINED OPERATOR AUDIT LOG
// =============================================================================

function ensureStateDir() {
  fs.mkdirSync(STATE_DIR, { recursive: true, mode: 0o700 });
}

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return null;
  }
}

function writeJsonAtomic(filePath, data) {
  ensureStateDir();
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { mode: 0o600 });
  try {
    fs.chmodSync(tmpPath, 0o600);
  } catch {
    // Best-effort on platforms without POSIX chmod.
  }
  fs.renameSync(tmpPath, filePath);
}

function defaultLedger() {
  return {
    schemaVersion: 1,
    namespaces: [DEFAULT_NAMESPACE],
    policy: {
      minRedactPolicy: "soc2_coding",
      failModeDestructive: "fail_closed",
      failModeReadonly: "fail_open",
      staleDays: 60,
      alertWebhookUrl: "",
      dailyTokenBudget: 500000,
    },
    undoQueue: [],
    gdprReceipts: [],
    triageState: {},
    metrics: {
      gateEvaluations: 0,
      gateBlocks: 0,
      gateWarns: 0,
      gateAllows: 0,
      circuitFallbacks: 0,
      backtestsRun: 0,
      rulesPromoted: 0,
    },
    operatorAudit: [],
  };
}

function loadLedger() {
  const raw = readJsonSafe(LEDGER_PATH);
  const base = defaultLedger();
  if (!raw || typeof raw !== "object") return base;
  return {
    ...base,
    ...raw,
    namespaces: Array.isArray(raw.namespaces) && raw.namespaces.length > 0 ? Array.from(new Set(raw.namespaces)) : base.namespaces,
    policy: { ...base.policy, ...(raw.policy || {}) },
    metrics: { ...base.metrics, ...(raw.metrics || {}) },
    undoQueue: Array.isArray(raw.undoQueue) ? raw.undoQueue : [],
    gdprReceipts: Array.isArray(raw.gdprReceipts) ? raw.gdprReceipts : [],
    triageState: raw.triageState && typeof raw.triageState === "object" ? raw.triageState : {},
    operatorAudit: Array.isArray(raw.operatorAudit) ? raw.operatorAudit : [],
  };
}

function saveLedger(ledger) {
  writeJsonAtomic(LEDGER_PATH, ledger);
  return ledger;
}

function computeAuditHash(prevHash, entry) {
  const payload = JSON.stringify({
    prevHash,
    id: entry.id,
    at: entry.at,
    action: entry.action,
    namespace: entry.namespace,
    summary: entry.summary,
    meta: entry.meta || {},
  });
  return crypto.createHash("sha256").update(payload).digest("hex");
}

function appendOperatorAudit(ledger, action, namespace, summary, meta = {}) {
  const list = Array.isArray(ledger.operatorAudit) ? ledger.operatorAudit : [];
  const prevHash = list.length > 0 ? list[list.length - 1].entryHash : "GENESIS";
  const entry = {
    id: `aud_${crypto.randomBytes(6).toString("hex")}`,
    at: new Date().toISOString(),
    action,
    namespace: namespace || DEFAULT_NAMESPACE,
    summary,
    meta,
    prevHash,
    entryHash: "",
  };
  entry.entryHash = computeAuditHash(prevHash, entry);
  list.push(entry);
  ledger.operatorAudit = list.slice(-500);
  return entry;
}

function verifyOperatorAuditChain(entries) {
  const list = Array.isArray(entries) ? entries : [];
  if (list.length === 0) return { ok: true, verified: 0, total: 0, brokenAt: null };
  let expectedPrev = list[0].prevHash || "GENESIS";
  for (let i = 0; i < list.length; i += 1) {
    const e = list[i];
    if (e.prevHash !== expectedPrev) {
      return { ok: false, verified: i, total: list.length, brokenAt: e.id || i };
    }
    const recomputed = computeAuditHash(e.prevHash, e);
    if (recomputed !== e.entryHash) {
      return { ok: false, verified: i, total: list.length, brokenAt: e.id || i };
    }
    expectedPrev = e.entryHash;
  }
  return { ok: true, verified: list.length, total: list.length, brokenAt: null };
}

function recordLatency(ms) {
  if (!Number.isFinite(ms)) return;
  latencySamples.push(ms);
  if (latencySamples.length > 80) latencySamples.shift();
}

function computeLatencyStats() {
  if (latencySamples.length === 0) return { count: 0, p50Ms: null, p95Ms: null, maxMs: null };
  const sorted = [...latencySamples].sort((a, b) => a - b);
  const pick = (q) => sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * q))];
  return {
    count: sorted.length,
    p50Ms: Number(pick(0.5).toFixed(1)),
    p95Ms: Number(pick(0.95).toFixed(1)),
    maxMs: Number(sorted[sorted.length - 1].toFixed(1)),
  };
}

function recordUpstreamSuccess() {
  circuitState.status = "CLOSED";
  circuitState.consecutiveFailures = 0;
  circuitState.openedUntil = 0;
  circuitState.lastSuccessAt = new Date().toISOString();
}

function recordUpstreamFailure(errMsg) {
  circuitState.consecutiveFailures += 1;
  circuitState.lastError = String(errMsg || "upstream error");
  circuitState.lastErrorAt = new Date().toISOString();
  if (circuitState.consecutiveFailures >= 3) {
    circuitState.status = "OPEN";
    circuitState.openedUntil = Date.now() + 30000;
  }
}

function getEffectiveCircuitState() {
  if (circuitState.status === "OPEN" && Date.now() >= circuitState.openedUntil) {
    circuitState.status = "HALF_OPEN";
  }
  return {
    status: circuitState.status,
    consecutiveFailures: circuitState.consecutiveFailures,
    retryAfterMs: circuitState.status === "OPEN" ? Math.max(0, circuitState.openedUntil - Date.now()) : 0,
    lastError: circuitState.lastError,
    lastErrorAt: circuitState.lastErrorAt,
    lastSuccessAt: circuitState.lastSuccessAt,
  };
}

// =============================================================================
// CONFIG LOADING & WRITER AGENT REGISTRATION
// =============================================================================

function loadFallbackSlashMLKey() {
  const fromEnv = String(process.env.SLASHML_API_KEY || "").trim();
  if (fromEnv) return { apiKey: fromEnv, source: "env" };

  const candidates = [
    path.join(os.homedir(), ".config", "slashml", "config.json"),
    path.join(os.homedir(), ".slashml", "config.json"),
  ];
  for (const p of candidates) {
    const parsed = readJsonSafe(p);
    const key = String(parsed?.apiKey || parsed?.api_key || parsed?.SLASHML_API_KEY || "").trim();
    if (key) return { apiKey: key, source: "cli-config" };
  }
  return { apiKey: "", source: "none" };
}

function loadConfig() {
  const saved = readJsonSafe(CONFIG_PATH) || {};
  const savedKey = String(saved.apiKey || "").trim();
  const fallback = savedKey ? { apiKey: savedKey, source: "app-state" } : loadFallbackSlashMLKey();
  const rawBase = String(saved.baseUrl || process.env.SLASHML_BASE_URL || DEFAULT_BASE_URL).trim();
  const checkedBase = validateBaseUrl(rawBase);
  return {
    apiKey: fallback.apiKey,
    keySource: fallback.source,
    baseUrl: checkedBase.ok ? checkedBase.url : DEFAULT_BASE_URL,
    namespace: String(saved.namespace || DEFAULT_NAMESPACE).trim() || DEFAULT_NAMESPACE,
    updatedAt: saved.updatedAt || null,
  };
}

function saveConfig(patch) {
  const prev = readJsonSafe(CONFIG_PATH) || {};
  const next = {
    apiKey: patch.apiKey !== undefined ? String(patch.apiKey).trim() : String(prev.apiKey || ""),
    baseUrl:
      patch.baseUrl !== undefined
        ? String(patch.baseUrl).trim().replace(/\/+$/, "") || DEFAULT_BASE_URL
        : String(prev.baseUrl || DEFAULT_BASE_URL),
    namespace:
      patch.namespace !== undefined
        ? String(patch.namespace).trim() || DEFAULT_NAMESPACE
        : String(prev.namespace || DEFAULT_NAMESPACE),
    updatedAt: new Date().toISOString(),
  };
  writeJsonAtomic(CONFIG_PATH, next);
  return loadConfig();
}

function maskKey(key) {
  if (!key) return "";
  if (key.length <= 10) return "****";
  return `${key.slice(0, 7)}...${key.slice(-4)}`;
}

async function ensureWriterAgentForPolicy(cfg, effectivePolicy) {
  const profile = WRITER_AGENT_FOR_POLICY[effectivePolicy] || WRITER_AGENT_FOR_POLICY.soc2_coding;
  if (!cfg.apiKey) return profile.agentId;
  const cacheKey = `${cfg.baseUrl}:${cfg.apiKey.slice(-8)}:${profile.agentId}`;
  if (registeredWriterKeys.has(cacheKey)) return profile.agentId;
  if (inFlightWriterRegs.has(cacheKey)) {
    await inFlightWriterRegs.get(cacheKey);
    return profile.agentId;
  }

  const regPromise = (async () => {
    const res = await slashmlFetch(cfg, "POST", "/v1/agents/", {
      body: {
        agent_id: profile.agentId,
        name: profile.name,
        access_mode: "read_write",
        redact_policy: profile.redactPolicy,
        redact_scope: "memorize_and_recall",
      },
      timeoutMs: 10000,
    });
    if (res.ok) {
      registeredWriterKeys.add(cacheKey);
    }
  })().finally(() => {
    inFlightWriterRegs.delete(cacheKey);
  });

  inFlightWriterRegs.set(cacheKey, regPromise);
  await regPromise;
  return profile.agentId;
}

// =============================================================================
// PROXY SIGNATURE & HTTP HELPERS
// =============================================================================

function verifyProxySignature(req, rawBody) {
  if (!PROXY_SECRET) return true;
  const header = String(req.headers["x-kirocrew-proxy"] || "");
  const sep = header.indexOf(":");
  if (sep <= 0) return false;
  const tsStr = header.slice(0, sep);
  const providedSig = header.slice(sep + 1);
  const ts = Number(tsStr);
  if (!Number.isFinite(ts)) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - ts) > 65) return false;

  const bodyHash = crypto.createHash("sha256").update(rawBody).digest("hex");
  const wireTarget = req.url || "/";
  const msg = `${tsStr}:${req.method}:${wireTarget}:${bodyHash}`;
  const expectedSig = crypto.createHmac("sha256", PROXY_SECRET).update(msg).digest("hex");

  const a = Buffer.from(providedSig, "utf-8");
  const b = Buffer.from(expectedSig, "utf-8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function readBodyBuffer(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > 2 * 1024 * 1024) {
        reject(new Error("Request body exceeds 2 MiB limit"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

async function slashmlFetch(cfg, method, apiPath, options = {}) {
  if (!cfg.apiKey) {
    return {
      ok: false,
      status: 401,
      latencyMs: 0,
      networkError: false,
      data: { error: "SLASHML_API_KEY is not configured. Add your key in Fleet & Connection." },
    };
  }
  const circ = getEffectiveCircuitState();
  if (circ.status === "OPEN" && !options.bypassCircuit) {
    return {
      ok: false,
      status: 503,
      latencyMs: 0,
      circuitOpen: true,
      networkError: true,
      data: { error: `Circuit breaker OPEN (${circ.consecutiveFailures} upstream failures; retrying in ${Math.ceil(circ.retryAfterMs / 1000)}s)` },
    };
  }

  let url = `${cfg.baseUrl}${apiPath.startsWith("/") ? apiPath : `/${apiPath}`}`;
  if (options.params) {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(options.params)) {
      if (v !== undefined && v !== null && String(v) !== "") sp.set(k, String(v));
    }
    const qs = sp.toString();
    if (qs) url += `?${qs}`;
  }

  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
    Authorization: `Bearer ${cfg.apiKey}`,
    "X-API-Key": cfg.apiKey,
    "User-Agent": `kirocrew-slashml-observatory/${APP_VERSION}`,
  };
  if (options.callerAgentId) {
    headers["X-SlashML-Agent-Id"] = String(options.callerAgentId);
  }

  const started = performance.now();
  try {
    const res = await fetch(url, {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: AbortSignal.timeout(options.timeoutMs ?? 15000),
    });
    const latencyMs = Number((performance.now() - started).toFixed(1));
    recordLatency(latencyMs);
    const rawText = await res.text();
    let parsed;
    try {
      parsed = rawText ? JSON.parse(rawText) : {};
    } catch {
      parsed = { raw: rawText };
    }
    if (res.status >= 500) {
      recordUpstreamFailure(`HTTP ${res.status}`);
    } else if (res.ok) {
      recordUpstreamSuccess();
    }
    return { ok: res.ok, status: res.status, latencyMs, networkError: false, data: parsed };
  } catch (err) {
    const latencyMs = Number((performance.now() - started).toFixed(1));
    const msg = err instanceof Error ? err.message : String(err);
    recordUpstreamFailure(msg);
    return { ok: false, status: 503, latencyMs, networkError: true, data: { error: msg } };
  }
}

async function dispatchAlertWebhook(webhookUrl, eventPayload) {
  const checked = validateWebhookUrl(webhookUrl);
  if (!checked.ok || !checked.url) return { sent: false, reason: checked.error || "no webhook configured" };
  try {
    const res = await fetch(checked.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": `kirocrew-slashml-observatory/${APP_VERSION}`,
      },
      body: JSON.stringify({
        source: "slashml-kiro-observatory",
        version: APP_VERSION,
        timestamp: new Date().toISOString(),
        ...eventPayload,
      }),
      signal: AbortSignal.timeout(6000),
    });
    return { sent: res.ok, status: res.status };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : String(err) };
  }
}

function normalizeMemories(raw) {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.results)
      ? raw.results
      : Array.isArray(raw?.memories)
        ? raw.memories
        : [];
  return list.map((item) => ({
    id: String(item.id || item.memory_id || ""),
    text: String(item.memory || item.text || item.content || ""),
    score: typeof item.score === "number" ? Number(item.score.toFixed(3)) : null,
    status: String(item.status || (item.archived ? "archived" : "active")),
    createdAt: item.created_at || item.createdAt || null,
    updatedAt: item.updated_at || item.updatedAt || null,
    metadata: item.metadata || {},
  }));
}

function countRedactedSpans(payload) {
  if (!payload || typeof payload !== "object") return 0;
  for (const key of ["spans", "redactions", "redacted_spans", "matches"]) {
    if (Array.isArray(payload[key])) return payload[key].length;
  }
  if (typeof payload.redacted_count === "number") return payload.redacted_count;
  if (typeof payload.redaction_count === "number") return payload.redaction_count;
  return 0;
}

// =============================================================================
// BACKTEST ENGINE (DRY-RUN CANDIDATE GUARDRAIL AGAINST HISTORICAL SEL EVENTS)
// =============================================================================

const STOP_WORDS = new Set([
  "standing",
  "rule",
  "kiro",
  "guardrail",
  "recurring",
  "failure",
  "occurred",
  "across",
  "session",
  "sessions",
  "validate",
  "preconditions",
  "surface",
  "remediation",
  "before",
  "repeating",
  "this",
  "operation",
  "never",
  "always",
  "must",
  "should",
  "avoid",
  "with",
  "from",
  "that",
  "into",
  "when",
  "time",
  "times",
]);

function extractRuleTokens(ruleText, targetSignature) {
  const quoted = [];
  const quoteRe = /"([^"]{3,120})"/g;
  let m;
  while ((m = quoteRe.exec(ruleText)) !== null) {
    quoted.push(m[1].toLowerCase());
  }
  const sigParts = String(targetSignature || "")
    .split("|||")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length >= 3);

  const rawWords = `${ruleText} ${targetSignature || ""}`
    .toLowerCase()
    .replace(/[^a-z0-9_./:-]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));

  return {
    exactPhrases: Array.from(new Set([...quoted, ...sigParts])),
    keywords: Array.from(new Set(rawWords)).slice(0, 16),
  };
}

function classifyEventHealth(ev) {
  const out = String(ev?.outcome || "ok").toLowerCase();
  if (["denied", "error", "blocked", "failed", "refused", "rejected"].includes(out)) return "failure";
  if (Boolean(ev?.error) && !["ok", "granted", "allowed", "success", "staged", "invoked"].includes(out)) return "failure";
  return "healthy";
}

function runDeterministicBacktest(ruleText, targetSignature, events) {
  const { exactPhrases, keywords } = extractRuleTokens(ruleText, targetSignature);
  const sigLower = String(targetSignature || "").toLowerCase();
  const sigParts = sigLower.split("|||").map((s) => s.trim()).filter(Boolean);

  let totalFailures = 0;
  let failuresCaught = 0;
  let totalHealthy = 0;
  let healthyFlagged = 0;
  const caughtSamples = [];
  const falsePositiveSamples = [];

  for (const ev of events) {
    const kind = classifyEventHealth(ev);
    const hay = `${ev.event_type || ""} ${ev.operation || ""} ${ev.tool_kind || ""} ${ev.resources || ""} ${ev.error || ""} ${ev.outcome || ""}`.toLowerCase();

    let matched = false;
    let matchReason = "";

    // 1. Exact signature match (tool_kind + error or full signature)
    if (sigParts.length >= 2 && sigParts.every((p) => hay.includes(p))) {
      matched = true;
      matchReason = `signature:${sigParts.join("+")}`;
    } else if (exactPhrases.length > 0) {
      for (const phrase of exactPhrases) {
        if (phrase.includes("|||")) {
          const parts = phrase.split("|||").map((p) => p.trim()).filter(Boolean);
          if (parts.length > 0 && parts.every((p) => hay.includes(p))) {
            matched = true;
            matchReason = `phrase:${phrase}`;
            break;
          }
        } else if (hay.includes(phrase)) {
          matched = true;
          matchReason = `phrase:${phrase}`;
          break;
        }
      }
    }

    // 2. Fallback: high-specificity keyword overlap (>= 2 distinct domain keywords)
    if (!matched && keywords.length > 0) {
      const hits = keywords.filter((kw) => hay.includes(kw));
      const threshold = keywords.length <= 2 ? 1 : 2;
      if (hits.length >= threshold) {
        matched = true;
        matchReason = `keywords:${hits.slice(0, 3).join(",")}`;
      }
    }

    if (kind === "failure") {
      totalFailures += 1;
      if (matched) {
        failuresCaught += 1;
        if (caughtSamples.length < 5) {
          caughtSamples.push({
            eventId: ev.event_id || "",
            operation: ev.operation || ev.tool_kind || "event",
            error: ev.error || ev.outcome || "",
            reason: matchReason,
          });
        }
      }
    } else {
      totalHealthy += 1;
      if (matched) {
        healthyFlagged += 1;
        if (falsePositiveSamples.length < 5) {
          falsePositiveSamples.push({
            eventId: ev.event_id || "",
            operation: ev.operation || ev.tool_kind || "event",
            resources: ev.resources || "",
            reason: matchReason,
          });
        }
      }
    }
  }

  const fpRate = totalHealthy > 0 ? Number((healthyFlagged / totalHealthy).toFixed(4)) : 0;
  const recommendation =
    events.length === 0
      ? "INSUFFICIENT_HISTORY"
      : healthyFlagged > 0
        ? "BROAD_REVIEW_NEEDED"
        : failuresCaught > 0
          ? "SAFE_TO_PROMOTE"
          : "NARROW_OR_UNMATCHED";

  return {
    evaluatedEvents: events.length,
    totalPastFailures: totalFailures,
    pastFailuresCaught: failuresCaught,
    totalHealthyOps: totalHealthy,
    healthyOpsFlagged: healthyFlagged,
    falsePositiveRate: fpRate,
    recommendation,
    extractedTokens: { exactPhrases, keywords: keywords.slice(0, 8) },
    caughtSamples,
    falsePositiveSamples,
  };
}

// =============================================================================
// HTTP SERVER
// =============================================================================

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url || "/", `http://${HOST}:${PORT}`);
    const pathname = parsedUrl.pathname;

    // Health supervisor endpoint (bypass proxy signature)
    if (req.method === "GET" && (pathname === "/health" || pathname === "/healthz")) {
      sendJson(res, 200, {
        ok: true,
        app: APP_NAME,
        version: APP_VERSION,
        circuit: getEffectiveCircuitState(),
      });
      return;
    }

    const rawBody = await readBodyBuffer(req);
    if (!verifyProxySignature(req, rawBody)) {
      sendJson(res, 401, { ok: false, error: "Invalid Kiro Crew proxy HMAC signature" });
      return;
    }

    const bodyJson = (() => {
      if (!rawBody.length) return {};
      try {
        return JSON.parse(rawBody.toString("utf-8"));
      } catch {
        return {};
      }
    })();

    const cfg = loadConfig();
    const ledger = loadLedger();

    // GET /api/status - Also serves contributes.sessionControls[0].statusPath = "status"
    if (req.method === "GET" && pathname === "/api/status") {
      const requestedNs = String(parsedUrl.searchParams.get("namespace") || cfg.namespace).trim() || cfg.namespace;
      const circ = getEffectiveCircuitState();
      const latency = computeLatencyStats();
      if (!cfg.apiKey) {
        sendJson(res, 200, {
          ok: true,
          version: APP_VERSION,
          state: "warn",
          tooltip: "/ ml Kiro Observatory: configure SLASHML_API_KEY in Fleet & Connection",
          hasApiKey: false,
          keySource: "none",
          keyPreview: "",
          baseUrl: cfg.baseUrl,
          namespace: requestedNs,
          apiReachable: false,
          apiLatencyMs: null,
          activeCount: 0,
          circuit: circ,
          latencyStats: latency,
          policy: ledger.policy,
        });
        return;
      }

      const probe = await slashmlFetch(cfg, "GET", "/v1/memories", {
        params: { user_id: requestedNs, limit: 50 },
        timeoutMs: 8000,
      });
      const memories = probe.ok ? normalizeMemories(probe.data) : [];
      if (probe.ok) {
        ruleCache.set(requestedNs, { cachedAt: Date.now(), memories });
      }
      const activeCount = memories.filter((m) => m.status !== "archived" && m.status !== "forgotten").length;
      sendJson(res, 200, {
        ok: true,
        version: APP_VERSION,
        state: probe.ok ? "ok" : "warn",
        tooltip: probe.ok
          ? `/ ml Observatory connected (${requestedNs} | ${activeCount} memories | ${probe.latencyMs} ms)`
          : `/ ml Observatory degraded (HTTP ${probe.status} | circuit ${getEffectiveCircuitState().status})`,
        hasApiKey: true,
        keySource: cfg.keySource,
        keyPreview: maskKey(cfg.apiKey),
        baseUrl: cfg.baseUrl,
        namespace: requestedNs,
        apiReachable: probe.ok,
        apiLatencyMs: probe.latencyMs,
        apiStatus: probe.status,
        activeCount,
        circuit: getEffectiveCircuitState(),
        latencyStats: computeLatencyStats(),
        policy: ledger.policy,
      });
      return;
    }

    // GET /api/ledger - Durable operator state (undo queue, GDPR receipts, triage, audit chain, namespaces, metrics)
    if (req.method === "GET" && pathname === "/api/ledger") {
      sendJson(res, 200, {
        ok: true,
        version: APP_VERSION,
        namespaces: Array.from(new Set([cfg.namespace, ...ledger.namespaces])),
        policy: ledger.policy,
        undoQueue: ledger.undoQueue,
        gdprReceipts: ledger.gdprReceipts,
        triageState: ledger.triageState,
        metrics: ledger.metrics,
        circuit: getEffectiveCircuitState(),
        latencyStats: computeLatencyStats(),
        operatorAudit: ledger.operatorAudit.slice(-50).reverse(),
        auditChain: verifyOperatorAuditChain(ledger.operatorAudit),
      });
      return;
    }

    // GET /api/ledger/export - Downloadable signed compliance & operator audit bundle
    if (req.method === "GET" && pathname === "/api/ledger/export") {
      const bundle = {
        exportedAt: new Date().toISOString(),
        app: APP_NAME,
        version: APP_VERSION,
        activeNamespace: cfg.namespace,
        policy: ledger.policy,
        auditChainIntegrity: verifyOperatorAuditChain(ledger.operatorAudit),
        gdprArticle17Receipts: ledger.gdprReceipts,
        activeUndoQueue: ledger.undoQueue.map((u) => ({
          memoryId: u.memoryId,
          namespace: u.namespace,
          createdAt: u.createdAt,
          reason: u.reason,
        })),
        triageState: ledger.triageState,
        metrics: ledger.metrics,
        operatorAuditLog: ledger.operatorAudit,
      };
      sendJson(res, 200, bundle, {
        "Content-Disposition": `attachment; filename="slashml-observatory-compliance-${Date.now()}.json"`,
      });
      return;
    }

    // POST /api/config - Save SLASHML_API_KEY / baseUrl (SSRF-validated) / namespace in mode 0600 app state
    if (req.method === "POST" && pathname === "/api/config") {
      const patch = {};
      if (typeof bodyJson.apiKey === "string" && bodyJson.apiKey.trim()) {
        patch.apiKey = bodyJson.apiKey.trim();
      }
      if (typeof bodyJson.baseUrl === "string") {
        const checked = validateBaseUrl(bodyJson.baseUrl);
        if (!checked.ok) {
          sendJson(res, 400, { ok: false, error: checked.error });
          return;
        }
        patch.baseUrl = checked.url;
      }
      if (typeof bodyJson.namespace === "string" && bodyJson.namespace.trim()) {
        const ns = bodyJson.namespace.trim().slice(0, 80);
        if (!/^[a-zA-Z0-9._:-]+$/.test(ns)) {
          sendJson(res, 400, { ok: false, error: "Namespace may only contain letters, digits, ., _, :, and -." });
          return;
        }
        patch.namespace = ns;
        if (!ledger.namespaces.includes(ns)) {
          ledger.namespaces.push(ns);
        }
      }
      const updated = saveConfig(patch);
      appendOperatorAudit(ledger, "config_update", updated.namespace, "Updated / ml connection configuration", {
        baseUrl: updated.baseUrl,
        namespace: updated.namespace,
        keyRotated: Boolean(patch.apiKey),
      });
      saveLedger(ledger);
      sendJson(res, 200, {
        ok: true,
        hasApiKey: Boolean(updated.apiKey),
        keySource: updated.keySource,
        keyPreview: maskKey(updated.apiKey),
        baseUrl: updated.baseUrl,
        namespace: updated.namespace,
        namespaces: ledger.namespaces,
        updatedAt: updated.updatedAt,
      });
      return;
    }

    // POST /api/namespaces - Register or switch active namespace
    if (req.method === "POST" && pathname === "/api/namespaces") {
      const ns = String(bodyJson.namespace || "").trim().slice(0, 80);
      if (!ns || !/^[a-zA-Z0-9._:-]+$/.test(ns)) {
        sendJson(res, 400, { ok: false, error: "Valid namespace is required (letters, digits, ., _, :, -)." });
        return;
      }
      if (!ledger.namespaces.includes(ns)) {
        ledger.namespaces.push(ns);
      }
      if (bodyJson.setDefault !== false) {
        saveConfig({ namespace: ns });
      }
      appendOperatorAudit(ledger, "namespace_switch", ns, `Switched active Observatory namespace to ${ns}`);
      saveLedger(ledger);
      sendJson(res, 200, { ok: true, namespace: ns, namespaces: ledger.namespaces });
      return;
    }

    // POST /api/policy - Configure min redaction floor, fail-closed/fail-open, stale threshold, alert webhook
    if (req.method === "POST" && pathname === "/api/policy") {
      const nextPolicy = { ...ledger.policy };
      if (typeof bodyJson.minRedactPolicy === "string") {
        nextPolicy.minRedactPolicy = normalizeRedactPolicy(bodyJson.minRedactPolicy, ledger.policy.minRedactPolicy);
      }
      if (bodyJson.failModeDestructive === "fail_closed" || bodyJson.failModeDestructive === "fail_open") {
        nextPolicy.failModeDestructive = bodyJson.failModeDestructive;
      }
      if (bodyJson.failModeReadonly === "fail_closed" || bodyJson.failModeReadonly === "fail_open") {
        nextPolicy.failModeReadonly = bodyJson.failModeReadonly;
      }
      if (typeof bodyJson.staleDays === "number" && Number.isFinite(bodyJson.staleDays)) {
        nextPolicy.staleDays = Math.min(365, Math.max(7, Math.round(bodyJson.staleDays)));
      }
      if (typeof bodyJson.dailyTokenBudget === "number" && Number.isFinite(bodyJson.dailyTokenBudget)) {
        nextPolicy.dailyTokenBudget = Math.max(10000, Math.round(bodyJson.dailyTokenBudget));
      }
      if (typeof bodyJson.alertWebhookUrl === "string") {
        const checked = validateWebhookUrl(bodyJson.alertWebhookUrl);
        if (!checked.ok) {
          sendJson(res, 400, { ok: false, error: checked.error });
          return;
        }
        nextPolicy.alertWebhookUrl = checked.url;
      }
      ledger.policy = nextPolicy;
      appendOperatorAudit(ledger, "policy_update", cfg.namespace, "Updated governance & circuit-breaker policy", {
        minRedactPolicy: nextPolicy.minRedactPolicy,
        failModeDestructive: nextPolicy.failModeDestructive,
        failModeReadonly: nextPolicy.failModeReadonly,
        webhookConfigured: Boolean(nextPolicy.alertWebhookUrl),
      });
      saveLedger(ledger);
      sendJson(res, 200, { ok: true, policy: ledger.policy });
      return;
    }

    // POST /api/triage - Acknowledge, mute, or reopen a recurring SEL failure signature
    if (req.method === "POST" && pathname === "/api/triage") {
      const signature = String(bodyJson.signature || "").trim();
      const statusVal = String(bodyJson.status || "acknowledged").trim();
      const note = String(bodyJson.note || "").trim().slice(0, 280);
      if (!signature) {
        sendJson(res, 400, { ok: false, error: "signature is required" });
        return;
      }
      if (!["open", "acknowledged", "muted", "compiled"].includes(statusVal)) {
        sendJson(res, 400, { ok: false, error: "Invalid triage status" });
        return;
      }
      if (statusVal === "open") {
        delete ledger.triageState[signature];
      } else {
        ledger.triageState[signature] = {
          status: statusVal,
          note,
          memoryId: bodyJson.memoryId || ledger.triageState[signature]?.memoryId || null,
          updatedAt: new Date().toISOString(),
        };
      }
      appendOperatorAudit(ledger, "triage_update", cfg.namespace, `Marked failure "${signature}" as ${statusVal}`, { note });
      saveLedger(ledger);
      sendJson(res, 200, { ok: true, signature, triageState: ledger.triageState });
      return;
    }

    // POST /api/alerts/test - Verify configured HTTPS alert webhook
    if (req.method === "POST" && pathname === "/api/alerts/test") {
      const url = typeof bodyJson.alertWebhookUrl === "string" ? bodyJson.alertWebhookUrl : ledger.policy.alertWebhookUrl;
      if (!url) {
        sendJson(res, 400, { ok: false, error: "No HTTPS alertWebhookUrl configured." });
        return;
      }
      const checked = validateWebhookUrl(url);
      if (!checked.ok) {
        sendJson(res, 400, { ok: false, error: checked.error });
        return;
      }
      const delivery = await dispatchAlertWebhook(checked.url, {
        severity: "info",
        event: "observatory_webhook_test",
        namespace: cfg.namespace,
        message: "Test alert from / ml Kiro Observatory.",
      });
      appendOperatorAudit(ledger, "alert_webhook_test", cfg.namespace, `Tested alert webhook (sent=${delivery.sent})`);
      saveLedger(ledger);
      sendJson(res, delivery.sent ? 200 : 502, { ok: delivery.sent, delivery });
      return;
    }

    // GET /api/vault/memories - List live cloud memories for namespace (up to 100 + cache)
    if (req.method === "GET" && pathname === "/api/vault/memories") {
      const namespace = String(parsedUrl.searchParams.get("namespace") || cfg.namespace).trim() || cfg.namespace;
      const limit = Math.min(100, Math.max(1, Number(parsedUrl.searchParams.get("limit") || 100)));
      const resp = await slashmlFetch(cfg, "GET", "/v1/memories", {
        params: { user_id: namespace, limit },
      });
      if (!resp.ok) {
        const cached = ruleCache.get(namespace);
        if (cached && resp.networkError) {
          sendJson(res, 200, {
            ok: true,
            namespace,
            latencyMs: resp.latencyMs,
            staleCache: true,
            cachedAt: new Date(cached.cachedAt).toISOString(),
            memories: cached.memories,
          });
          return;
        }
        sendJson(res, resp.status, { ok: false, latencyMs: resp.latencyMs, error: resp.data?.detail || resp.data?.error || `HTTP ${resp.status}` });
        return;
      }
      const normalized = normalizeMemories(resp.data);
      ruleCache.set(namespace, { cachedAt: Date.now(), memories: normalized });
      sendJson(res, 200, {
        ok: true,
        namespace,
        latencyMs: resp.latencyMs,
        staleCache: false,
        memories: normalized,
      });
      return;
    }

    // POST /api/vault/search - Live semantic recall
    if (req.method === "POST" && pathname === "/api/vault/search") {
      const namespace = String(bodyJson.namespace || cfg.namespace).trim() || cfg.namespace;
      const query = String(bodyJson.query || "").trim();
      const topK = Math.min(25, Math.max(1, Number(bodyJson.topK || 10)));
      if (!query) {
        sendJson(res, 400, { ok: false, error: "query is required" });
        return;
      }
      const resp = await slashmlFetch(cfg, "POST", "/v1/memories/search", {
        body: { query, user_id: namespace, limit: topK, top_k: topK },
      });
      if (!resp.ok) {
        sendJson(res, resp.status, { ok: false, latencyMs: resp.latencyMs, error: resp.data?.detail || resp.data?.error || `HTTP ${resp.status}` });
        return;
      }
      sendJson(res, 200, {
        ok: true,
        namespace,
        query,
        latencyMs: resp.latencyMs,
        results: normalizeMemories(resp.data),
      });
      return;
    }

    // POST /api/guardrail/backtest - Dry-run candidate rule against real Flight Recorder events + inline redaction preview
    if (req.method === "POST" && pathname === "/api/guardrail/backtest") {
      const ruleText = String(bodyJson.ruleText || "").trim();
      const targetSignature = String(bodyJson.targetSignature || "").trim();
      const events = Array.isArray(bodyJson.events) ? bodyJson.events.slice(0, 500) : [];
      if (!ruleText) {
        sendJson(res, 400, { ok: false, error: "ruleText is required" });
        return;
      }
      const policyCheck = enforceRedactionFloor(bodyJson.redactPolicy, ledger.policy.minRedactPolicy);
      const backtest = runDeterministicBacktest(ruleText, targetSignature, events);

      let redactionPreview = {
        checkedLive: false,
        effectivePolicy: policyCheck.effectivePolicy,
        clampedByFloor: policyCheck.clampedByFloor,
        floorPolicy: policyCheck.floorPolicy,
        redactedSpans: 0,
        storedText: ruleText,
        latencyMs: 0,
      };
      if (cfg.apiKey) {
        const redactResp = await slashmlFetch(cfg, "POST", "/v1/memory/redact", {
          body: { text: ruleText, redact_policy: policyCheck.effectivePolicy },
          timeoutMs: 8000,
        });
        if (redactResp.ok) {
          redactionPreview = {
            checkedLive: true,
            effectivePolicy: policyCheck.effectivePolicy,
            clampedByFloor: policyCheck.clampedByFloor,
            floorPolicy: policyCheck.floorPolicy,
            redactedSpans: countRedactedSpans(redactResp.data),
            storedText: redactResp.data?.redacted_text || redactResp.data?.text || ruleText,
            latencyMs: redactResp.latencyMs,
          };
        }
      }

      ledger.metrics.backtestsRun += 1;
      saveLedger(ledger);
      sendJson(res, 200, {
        ok: true,
        backtest,
        redactionPreview,
      });
      return;
    }

    // POST /api/vault/memorize - Add standing rule / memory via immutable per-policy writer agent (floor enforced)
    if (req.method === "POST" && pathname === "/api/vault/memorize") {
      const namespace = String(bodyJson.namespace || cfg.namespace).trim() || cfg.namespace;
      const text = String(bodyJson.text || "").trim();
      const kind = String(bodyJson.kind || "standing_rule").trim();
      const targetSignature = String(bodyJson.targetSignature || "").trim();
      if (!text) {
        sendJson(res, 400, { ok: false, error: "text is required" });
        return;
      }
      const policyCheck = enforceRedactionFloor(bodyJson.redactPolicy, ledger.policy.minRedactPolicy);
      const writerAgentId = await ensureWriterAgentForPolicy(cfg, policyCheck.effectivePolicy);
      const resp = await slashmlFetch(cfg, "POST", "/v1/memories", {
        callerAgentId: writerAgentId,
        body: {
          messages: [{ role: "user", content: text }],
          text,
          user_id: namespace,
          caller_agent_id: writerAgentId,
          metadata: {
            source: "kirocrew-observatory",
            kind,
            targetSignature: targetSignature || undefined,
            backtested: Boolean(bodyJson.backtested),
            effectivePolicy: policyCheck.effectivePolicy,
          },
          infer: false,
          redact_policy: policyCheck.effectivePolicy,
          redact_scope: "memorize_and_recall",
        },
      });
      if (!resp.ok) {
        sendJson(res, resp.status, { ok: false, latencyMs: resp.latencyMs, error: resp.data?.detail || resp.data?.error || `HTTP ${resp.status}` });
        return;
      }
      ruleCache.delete(namespace);
      const items = normalizeMemories(resp.data);
      const memoryId = items[0]?.id || null;
      if (targetSignature) {
        ledger.triageState[targetSignature] = {
          status: "compiled",
          note: bodyJson.backtested ? "Backtested and promoted to / ml Cloud Memory" : "Promoted to / ml Cloud Memory",
          memoryId,
          updatedAt: new Date().toISOString(),
        };
        ledger.metrics.rulesPromoted += 1;
      }
      if (!ledger.namespaces.includes(namespace)) {
        ledger.namespaces.push(namespace);
      }
      appendOperatorAudit(ledger, bodyJson.backtested ? "backtest_promote" : "memorize", namespace, `Stored ${kind} (${policyCheck.effectivePolicy})`, {
        memoryId,
        writerAgentId,
        clampedByFloor: policyCheck.clampedByFloor,
        targetSignature: targetSignature || undefined,
      });
      saveLedger(ledger);
      sendJson(res, 200, {
        ok: true,
        namespace,
        latencyMs: resp.latencyMs,
        effectivePolicy: policyCheck.effectivePolicy,
        clampedByFloor: policyCheck.clampedByFloor,
        writerAgentId,
        redactedSpans: countRedactedSpans(resp.data),
        memory: items[0] || null,
        raw: resp.data,
      });
      return;
    }

    // POST /api/vault/forget - Reversible soft-forget persisted to durable undoQueue
    if (req.method === "POST" && pathname === "/api/vault/forget") {
      const namespace = String(bodyJson.namespace || cfg.namespace).trim() || cfg.namespace;
      const memoryId = String(bodyJson.memoryId || "").trim();
      const textPreview = String(bodyJson.textPreview || "").trim().slice(0, 160);
      const reason = String(bodyJson.reason || "Soft-forgotten via Kiro Observatory").trim();
      if (!memoryId) {
        sendJson(res, 400, { ok: false, error: "memoryId is required" });
        return;
      }
      const writerAgentId = await ensureWriterAgentForPolicy(cfg, ledger.policy.minRedactPolicy);
      const resp = await slashmlFetch(cfg, "POST", "/v1/memory/forget", {
        callerAgentId: writerAgentId,
        body: { namespace, target: memoryId, reason, caller_agent_id: writerAgentId },
      });
      if (!resp.ok) {
        sendJson(res, resp.status, { ok: false, latencyMs: resp.latencyMs, error: resp.data?.detail || resp.data?.error || `HTTP ${resp.status}` });
        return;
      }
      ruleCache.delete(namespace);
      const undoToken = resp.data?.undo_token || resp.data?.undoToken || null;
      if (undoToken) {
        ledger.undoQueue = [
          {
            memoryId,
            namespace,
            text: textPreview || memoryId,
            undoToken,
            reason,
            latencyMs: resp.latencyMs,
            createdAt: new Date().toISOString(),
          },
          ...ledger.undoQueue.filter((u) => u.undoToken !== undoToken),
        ].slice(0, 50);
      }
      appendOperatorAudit(ledger, "forget", namespace, `Soft-forgot memory ${memoryId.slice(0, 12)}`, { reason, hasUndoToken: Boolean(undoToken) });
      saveLedger(ledger);
      sendJson(res, 200, {
        ok: true,
        memoryId,
        latencyMs: resp.latencyMs,
        undoToken,
        raw: resp.data,
      });
      return;
    }

    // POST /api/vault/bulk-forget - Batch reversible soft-forget persisting all undo_tokens
    if (req.method === "POST" && pathname === "/api/vault/bulk-forget") {
      const namespace = String(bodyJson.namespace || cfg.namespace).trim() || cfg.namespace;
      const items = Array.isArray(bodyJson.items) ? bodyJson.items.slice(0, 25) : [];
      const reason = String(bodyJson.reason || "Bulk soft-forget via Kiro Observatory").trim();
      if (items.length === 0) {
        sendJson(res, 400, { ok: false, error: "items array is required" });
        return;
      }
      const writerAgentId = await ensureWriterAgentForPolicy(cfg, ledger.policy.minRedactPolicy);
      const results = [];
      for (const item of items) {
        const memoryId = String(item?.id || item?.memoryId || "").trim();
        if (!memoryId) continue;
        const resp = await slashmlFetch(cfg, "POST", "/v1/memory/forget", {
          callerAgentId: writerAgentId,
          body: { namespace, target: memoryId, reason, caller_agent_id: writerAgentId },
        });
        const undoToken = resp.ok ? resp.data?.undo_token || resp.data?.undoToken || null : null;
        if (undoToken) {
          ledger.undoQueue = [
            {
              memoryId,
              namespace,
              text: String(item?.text || memoryId).slice(0, 160),
              undoToken,
              reason,
              latencyMs: resp.latencyMs,
              createdAt: new Date().toISOString(),
            },
            ...ledger.undoQueue.filter((u) => u.undoToken !== undoToken),
          ].slice(0, 50);
        }
        results.push({ memoryId, ok: resp.ok, undoToken, status: resp.status });
      }
      ruleCache.delete(namespace);
      const succeeded = results.filter((r) => r.ok).length;
      appendOperatorAudit(ledger, "bulk_forget", namespace, `Bulk soft-forgot ${succeeded}/${items.length} memories`, { reason });
      saveLedger(ledger);
      sendJson(res, 200, { ok: true, succeeded, total: items.length, results });
      return;
    }

    // POST /api/vault/undo - Reverse soft-forget and remove from durable undoQueue
    if (req.method === "POST" && pathname === "/api/vault/undo") {
      const undoToken = String(bodyJson.undoToken || "").trim();
      if (!undoToken) {
        sendJson(res, 400, { ok: false, error: "undoToken is required" });
        return;
      }
      const writerAgentId = await ensureWriterAgentForPolicy(cfg, ledger.policy.minRedactPolicy);
      const resp = await slashmlFetch(cfg, "POST", "/v1/memory/undo", {
        callerAgentId: writerAgentId,
        body: { undo_token: undoToken, caller_agent_id: writerAgentId },
      });
      if (!resp.ok) {
        sendJson(res, resp.status, { ok: false, restored: false, latencyMs: resp.latencyMs, error: resp.data?.detail || resp.data?.error || `HTTP ${resp.status}` });
        return;
      }
      const upstreamRestored =
        resp.data?.restored !== false &&
        resp.data?.found !== false &&
        resp.data?.ok !== false &&
        (resp.data?.restored === true ||
          resp.data?.status === "restored" ||
          (typeof resp.data?.restored_count === "number" && resp.data.restored_count > 0) ||
          Boolean(resp.data?.memory_id || resp.data?.id));
      if (!upstreamRestored) {
        sendJson(res, 409, {
          ok: false,
          restored: false,
          latencyMs: resp.latencyMs,
          error: resp.data?.detail || resp.data?.error || "Undo token expired or was not restored upstream.",
          raw: resp.data,
        });
        return;
      }
      const existing = ledger.undoQueue.find((u) => u.undoToken === undoToken);
      ledger.undoQueue = ledger.undoQueue.filter((u) => u.undoToken !== undoToken);
      ruleCache.delete(existing?.namespace || cfg.namespace);
      appendOperatorAudit(ledger, "undo", existing?.namespace || cfg.namespace, `Restored memory ${(existing?.memoryId || "").slice(0, 12)} from undo_token`);
      saveLedger(ledger);
      sendJson(res, 200, {
        ok: true,
        latencyMs: resp.latencyMs,
        restored: true,
        raw: resp.data,
      });
      return;
    }

    // POST /api/vault/purge - Permanent GDPR Article 17 erasure requiring typed confirmation + reason
    if (req.method === "POST" && pathname === "/api/vault/purge") {
      const memoryId = String(bodyJson.memoryId || "").trim();
      const namespace = String(bodyJson.namespace || cfg.namespace).trim() || cfg.namespace;
      const reason = String(bodyJson.reason || "").trim();
      const confirmPhrase = String(bodyJson.confirmPhrase || "").trim();
      if (!memoryId) {
        sendJson(res, 400, { ok: false, error: "memoryId is required" });
        return;
      }
      if (reason.length < 6) {
        sendJson(res, 400, { ok: false, error: "GDPR Art. 17 erasure requires a documented reason (at least 6 characters)." });
        return;
      }
      const expectedPrefix = memoryId.slice(0, 8);
      if (confirmPhrase !== "PURGE" && confirmPhrase !== expectedPrefix) {
        sendJson(res, 400, {
          ok: false,
          error: `Typed confirmation required: enter "PURGE" (or "${expectedPrefix}") to execute permanent GDPR erasure.`,
        });
        return;
      }
      const writerAgentId = await ensureWriterAgentForPolicy(cfg, ledger.policy.minRedactPolicy);
      const resp = await slashmlFetch(cfg, "POST", "/v1/memory/purge", {
        callerAgentId: writerAgentId,
        body: { memory_ids: [memoryId], user_id: namespace, reason, caller_agent_id: writerAgentId },
      });
      if (!resp.ok) {
        sendJson(res, resp.status, { ok: false, purged: false, latencyMs: resp.latencyMs, error: resp.data?.detail || resp.data?.error || `HTTP ${resp.status}` });
        return;
      }
      const upstreamAuditId = resp.data?.audit_id || resp.data?.auditId || null;
      const upstreamConfirmed =
        resp.data?.found !== false &&
        resp.data?.purged !== false &&
        resp.data?.ok !== false &&
        (Boolean(upstreamAuditId) ||
          resp.data?.purged === true ||
          resp.data?.status === "purged" ||
          (typeof resp.data?.purged_count === "number" && resp.data.purged_count > 0) ||
          (typeof resp.data?.deleted_count === "number" && resp.data.deleted_count > 0));
      if (!upstreamConfirmed) {
        sendJson(res, 404, {
          ok: false,
          purged: false,
          latencyMs: resp.latencyMs,
          error: resp.data?.detail || resp.data?.error || "Target record was not found or not purged upstream.",
          raw: resp.data,
        });
        return;
      }
      ruleCache.delete(namespace);
      const signed = Boolean(upstreamAuditId);
      const auditId = upstreamAuditId || "unconfirmed";
      const receipt = {
        memoryId,
        namespace,
        auditId,
        signed,
        reason,
        latencyMs: resp.latencyMs,
        purgedAt: new Date().toISOString(),
      };
      ledger.gdprReceipts = [receipt, ...ledger.gdprReceipts].slice(0, 100);
      ledger.undoQueue = ledger.undoQueue.filter((u) => u.memoryId !== memoryId);
      appendOperatorAudit(ledger, "gdpr_purge", namespace, `Executed GDPR Art. 17 purge (${auditId})`, { memoryId, reason, signed });
      saveLedger(ledger);
      sendJson(res, 200, {
        ok: true,
        purged: true,
        signed,
        memoryId,
        latencyMs: resp.latencyMs,
        auditId,
        receipt,
        raw: resp.data,
      });
      return;
    }

    // POST /api/guardrail/intervene - Live PreToolUse BLOCK/WARN/SILENT check with fail-closed/fail-open circuit fallback
    if (req.method === "POST" && pathname === "/api/guardrail/intervene") {
      const namespace = String(bodyJson.namespace || cfg.namespace).trim() || cfg.namespace;
      const toolName = String(bodyJson.toolName || "execute_bash").trim();
      const actionText = String(bodyJson.actionText || "").trim();
      const forceCircuitFallback = Boolean(bodyJson.simulateOutage);
      if (!actionText) {
        sendJson(res, 400, { ok: false, error: "actionText is required" });
        return;
      }

      const writerAgentId = WRITER_AGENT_FOR_POLICY[ledger.policy.minRedactPolicy]?.agentId || "guardian-writer-soc2";
      const resp = forceCircuitFallback
        ? { ok: false, status: 503, latencyMs: 0, networkError: true, circuitOpen: true, data: { error: "Simulated upstream outage" } }
        : await slashmlFetch(cfg, "POST", "/v1/memory/intervene", {
            callerAgentId: writerAgentId,
            body: {
              hook_event_name: "PreToolUse",
              prompt: actionText,
              text: actionText,
              tool_name: toolName,
              tool_input: { command: actionText, new_string: actionText },
              user_id: namespace,
              session_id: `obs_eval_${crypto.randomBytes(6).toString("hex")}`,
              commit_writes: false,
              top_k: 5,
            },
          });

      const isSimulation = forceCircuitFallback || bodyJson.dryRun === true;
      const isLiveHookSource = bodyJson.source === "hook";
      if (!isSimulation) {
        ledger.metrics.gateEvaluations += 1;
      }

      if (!resp.ok && (resp.networkError || resp.circuitOpen || resp.status >= 500)) {
        const destructive = isDestructiveTool(toolName);
        const failPolicy = destructive ? ledger.policy.failModeDestructive : ledger.policy.failModeReadonly;
        const verdict = failPolicy === "fail_closed" ? "BLOCK" : "WARN";
        if (!isSimulation) {
          ledger.metrics.circuitFallbacks += 1;
          if (verdict === "BLOCK") ledger.metrics.gateBlocks += 1;
          else ledger.metrics.gateWarns += 1;
          saveLedger(ledger);
        }
        sendJson(res, 200, {
          ok: true,
          simulated: isSimulation,
          source: isLiveHookSource ? "hook" : "evaluator",
          namespace,
          toolName,
          verdict,
          exitCode: verdict === "BLOCK" ? 2 : 0,
          circuitFallback: true,
          appliedFailPolicy: failPolicy,
          toolClass: destructive ? "destructive" : "readonly",
          reason: `Upstream / ml unavailable (${resp.data?.error || `HTTP ${resp.status}`}). Applied ${failPolicy} policy for ${destructive ? "destructive" : "read-only"} tool "${toolName}".`,
          confidence: null,
          matchedRules: [],
          latencyMs: resp.latencyMs,
          circuit: getEffectiveCircuitState(),
        });
        return;
      }

      if (!resp.ok) {
        saveLedger(ledger);
        sendJson(res, resp.status, { ok: false, latencyMs: resp.latencyMs, error: resp.data?.detail || resp.data?.error || `HTTP ${resp.status}` });
        return;
      }

      const rawAction = String(resp.data?.action || resp.data?.decision || resp.data?.verdict || "SILENT").toUpperCase();
      const severity = String(resp.data?.intervention_severity || "").toUpperCase();
      const verdict =
        rawAction === "BLOCK" || (Boolean(resp.data?.should_intervene) && severity === "BLOCK")
          ? "BLOCK"
          : rawAction === "WARN" || Boolean(resp.data?.should_intervene)
            ? "WARN"
            : "SILENT";

      if (!isSimulation) {
        if (verdict === "BLOCK") ledger.metrics.gateBlocks += 1;
        else if (verdict === "WARN") ledger.metrics.gateWarns += 1;
        else ledger.metrics.gateAllows += 1;
        saveLedger(ledger);
      }

      const reason =
        resp.data?.intervention_message ||
        resp.data?.violated_memory_text ||
        resp.data?.reason ||
        resp.data?.message ||
        "";

      // Non-blocking alert webhook only on live hook BLOCK (or explicit opt-in), never on dry-run previews
      if (verdict === "BLOCK" && ledger.policy.alertWebhookUrl && (isLiveHookSource || bodyJson.dispatchAlert === true)) {
        dispatchAlertWebhook(ledger.policy.alertWebhookUrl, {
          severity: "high",
          event: "pretooluse_block",
          namespace,
          toolName,
          reason,
        }).catch(() => {});
      }

      sendJson(res, 200, {
        ok: true,
        simulated: isSimulation,
        source: isLiveHookSource ? "hook" : "evaluator",
        namespace,
        toolName,
        verdict,
        exitCode: verdict === "BLOCK" ? 2 : 0,
        circuitFallback: false,
        reason,
        confidence: resp.data?.intervene_confidence ?? null,
        matchedRules: resp.data?.matched_memories || resp.data?.memories || resp.data?.rules || [],
        latencyMs: resp.latencyMs,
        circuit: getEffectiveCircuitState(),
        raw: resp.data,
      });
      return;
    }

    // POST /api/security/probe - Synthetic Diagnostics Self-Test (RBAC 403 + Inline Redaction)
    if (req.method === "POST" && pathname === "/api/security/probe") {
      const probeSuffix = crypto.randomBytes(3).toString("hex");
      const roAgentId = `kc-diag-ro-${probeSuffix}`;
      const probeNs = `kc-diag-${probeSuffix}`;

      const reg = await slashmlFetch(cfg, "POST", "/v1/agents/", {
        body: {
          agent_id: roAgentId,
          name: "Kiro Observatory Diagnostics Probe [RO]",
          access_mode: "read_only",
          redact_policy: "enterprise_strict",
          redact_scope: "recall_only",
        },
      });

      const writeAttempt = await slashmlFetch(cfg, "POST", "/v1/memories", {
        callerAgentId: roAgentId,
        body: {
          messages: [{ role: "user", content: "DIAGNOSTIC_PROBE: verify read_only write rejection" }],
          text: "DIAGNOSTIC_PROBE: verify read_only write rejection",
          user_id: probeNs,
          caller_agent_id: roAgentId,
          infer: false,
        },
      });

      await slashmlFetch(cfg, "DELETE", `/v1/agents/${encodeURIComponent(roAgentId)}/`).catch(() => {});

      const fakeAws = "AKIA" + "IOSFODNN7EXAMPLE";
      const fakeStripe = "sk_live_" + "51KiroDemoTestToken00000000";
      const sampleText = `Diagnostic alert ops@acme-demo.test (555-019-4821): AWS=${fakeAws}, Stripe=${fakeStripe}, Patient MRN-8841920.`;
      const redactResp = await slashmlFetch(cfg, "POST", "/v1/memory/redact", {
        body: {
          text: sampleText,
          redact_policy: "enterprise_strict",
        },
      });

      appendOperatorAudit(ledger, "diagnostics_self_test", cfg.namespace, `Executed RBAC 403 + Redaction diagnostic self-test`, {
        rbacStatus: writeAttempt.status,
        redactedSpans: countRedactedSpans(redactResp.data),
        syntheticSelfTest: true,
      });
      saveLedger(ledger);

      sendJson(res, 200, {
        ok: true,
        syntheticSelfTest: true,
        rbac: {
          agentId: roAgentId,
          registered: reg.ok,
          writeStatus: writeAttempt.status,
          blockedWith403: writeAttempt.status === 403,
          latencyMs: writeAttempt.latencyMs,
          detail: writeAttempt.data?.detail || writeAttempt.data?.error || (writeAttempt.status === 403 ? "Forbidden: read_only agent cannot write" : `HTTP ${writeAttempt.status}`),
        },
        redaction: {
          ok: redactResp.ok,
          latencyMs: redactResp.latencyMs,
          redactedCount: countRedactedSpans(redactResp.data),
          redactedText: redactResp.data?.redacted_text || redactResp.data?.text || "",
          spans: redactResp.data?.spans || redactResp.data?.redactions || [],
        },
      });
      return;
    }

    sendJson(res, 404, { ok: false, error: `Unknown route: ${req.method} ${pathname}` });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[${APP_NAME}] production backend v${APP_VERSION} listening on http://${HOST}:${PORT}`);
});
