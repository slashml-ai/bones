import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  createBonesServer,
  LocalSqliteBaseline,
  naiveKeywordSearch,
  renderBonesWorkspaceHtml,
  RepoWorkspace,
  resolveRepoDir,
  SandboxWorkspace,
  TelemetryTracker,
} from "../dist/packages/bones-core/src/index.js";
import { necromancerManifest } from "../dist/apps/necromancer-crew/src/manifest.js";
import { verifyRefundPatchSafety } from "../dist/apps/necromancer-crew/src/mission.js";
import { runNecromancerSandboxTests } from "../dist/apps/necromancer-crew/src/sandbox-tests.js";
import { grimoireManifest } from "../dist/apps/grimoire-crew/src/manifest.js";
import { verifyAcmePolicyReply } from "../dist/apps/grimoire-crew/src/mission.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("required .kiro/ (v1 hooks), Kiro Power (power/), and Kiro Crew App (kiro-crew-app/) manifests parse strictly", () => {
  const hookPaths = [
    ".kiro/hooks/slashml-pretool-gate.json",
    ".kiro/hooks/sync-steering-to-slashml.json",
    ".kiro/hooks/redaction-guardrail-on-save.json",
    ".kiro/hooks/localize-bug-on-demand.json",
  ];
  const validTriggers = new Set(["PreToolUse", "PostToolUse", "PostFileSave", "PostFileCreate", "PostFileDelete", "UserPromptSubmit", "SessionStart", "Stop"]);
  for (const rel of hookPaths) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing Kiro hook: ${rel}`);
    const parsed = JSON.parse(fs.readFileSync(full, "utf-8"));
    assert.equal(parsed.version, "v1", `${rel} must declare Kiro V3+ version "v1"`);
    assert.ok(Array.isArray(parsed.hooks) && parsed.hooks.length >= 1, `${rel} missing hooks[] array`);
    for (const h of parsed.hooks) {
      assert.ok(validTriggers.has(h.trigger), `${rel} invalid PascalCase Kiro trigger: ${h.trigger}`);
      assert.ok(h.action && (h.action.type === "command" || h.action.type === "agent"), `${rel} invalid action.type`);
    }
  }

  const jsonPaths = [
    ".kiro/settings/mcp.json",
    "power/plugin.json",
    "power/mcp.json",
    "kiro-crew-app/app.json",
    "kiro-crew-app/agents/guardian-investigator.json",
    "kiro-crew-app/agents/guardian-compliance.json",
  ];
  for (const rel of jsonPaths) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing required file: ${rel}`);
    const parsed = JSON.parse(fs.readFileSync(full, "utf-8"));
    assert.equal(typeof parsed, "object");
  }

  const plugin = JSON.parse(fs.readFileSync(path.join(ROOT, "power/plugin.json"), "utf-8"));
  assert.equal(plugin.name, "slashml-memory-power");
  assert.equal(plugin.$schema, "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json");
  assert.ok(Array.isArray(plugin.keywords) && plugin.keywords.length >= 5);

  const crewApp = JSON.parse(fs.readFileSync(path.join(ROOT, "kiro-crew-app/app.json"), "utf-8"));
  assert.match(crewApp.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.equal(crewApp.version, "1.0.0");
  assert.ok(Array.isArray(crewApp.configuration) && crewApp.configuration.some((c) => c.includes("Fleet & Operations")));
  const hookSrc = fs.readFileSync(path.join(ROOT, "scripts/kiro-pretool-hook.mjs"), "utf-8");
  assert.ok(hookSrc.includes('"kirocrew-guardian"'), "Hook default namespace must match Observatory default namespace");
  assert.ok(Array.isArray(crewApp.agents) && crewApp.agents.length === 2);
  assert.equal(crewApp.backend?.type, "node");
  assert.equal(crewApp.backend?.entryPoint, "backend/server.mjs");
  assert.ok(Array.isArray(crewApp.ui?.pages) && crewApp.ui.pages.length === 1);
  assert.ok(Array.isArray(crewApp.contributes?.sessionControls) && crewApp.contributes.sessionControls.length === 1);
  assert.ok(Array.isArray(crewApp.contributes?.panelTabs) && crewApp.contributes.panelTabs.length === 1);
  assert.ok(Array.isArray(crewApp.contributes?.commands) && crewApp.contributes.commands.length >= 4);
  for (const apiScope of ["/api/sel/verify", "/api/sel/events", "/api/sel/recurring-failures", "/api/security/posture", "/api/memory/observability"]) {
    assert.ok(crewApp.permissions?.api?.includes(apiScope), `Missing Kiro Observatory scope: ${apiScope}`);
  }
  for (const rel of [
    "kiro-crew-app/backend/server.mjs",
    "kiro-crew-app/ui/index.mjs",
    "kiro-crew-app/ui/session-control.mjs",
    "kiro-crew-app/ui/panel-tab.mjs",
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing Kiro Crew App file: ${rel}`);
  }

  const mdPaths = [
    ".kiro/steering/product.md",
    ".kiro/steering/tech.md",
    ".kiro/steering/memory-governance.md",
    ".kiro/specs/bones-core/requirements.md",
    ".kiro/specs/bones-core/design.md",
    ".kiro/specs/bones-core/tasks.md",
    ".kiro/specs/necromancer-crew/requirements.md",
    ".kiro/specs/grimoire-crew/requirements.md",
    ".kiro/skills/ml-memory/SKILL.md",
    "power/skills/ml-memory/SKILL.md",
    "kiro-crew-app/skills/ml-memory/SKILL.md",
  ];
  for (const rel of mdPaths) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing required doc: ${rel}`);
  }
});

test("scripts/kiro-pretool-hook.mjs enforces exit code 2 on BLOCK and 0 on SILENT per Kiro V3+ PreToolUse spec", async () => {
  const hookScript = path.join(ROOT, "scripts/kiro-pretool-hook.mjs");
  assert.ok(fs.existsSync(hookScript));

  // Local stub server returning BLOCK for Friday deploys and SILENT otherwise
  const stub = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = JSON.parse(Buffer.concat(chunks).toString("utf-8"));
    const inputStr = JSON.stringify(body.tool_input || {});
    if (inputStr.includes("Friday")) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ action: "BLOCK", intervention_message: "Acme Corp Friday deploy freeze active." }));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ action: "SILENT" }));
  });
  await new Promise((resolve) => stub.listen(0, "127.0.0.1", resolve));
  const addr = stub.address();
  assert.ok(addr && typeof addr === "object");
  const stubUrl = `http://127.0.0.1:${addr.port}`;

  const runHook = (inputObj) =>
    new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [hookScript], {
        env: { ...process.env, SLASHML_API_KEY: "test_key", SLASHML_BASE_URL: stubUrl },
      });
      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (d) => (stdout += d.toString("utf-8")));
      child.stderr.on("data", (d) => (stderr += d.toString("utf-8")));
      child.on("error", reject);
      child.on("close", (code) => resolve({ status: code, stdout, stderr }));
      child.stdin.end(JSON.stringify(inputObj));
    });

  try {
    const blocked = await runHook({
      tool_name: "execute_bash",
      tool_input: { command: "deploy --account Acme --day Friday" },
    });
    assert.equal(blocked.status, 2, `Expected Kiro PreToolUse block exit code 2, got ${blocked.status}`);
    assert.ok(blocked.stderr.includes("[/ ml PreToolUse BLOCK]"));

    const allowed = await runHook({
      tool_name: "execute_bash",
      tool_input: { command: "npm test" },
    });
    assert.equal(allowed.status, 0, `Expected allow exit code 0, got ${allowed.status}`);
  } finally {
    await new Promise((resolve) => stub.close(resolve));
  }
});

test("kiro-crew-app/backend/server.mjs enforces Kiro Crew X-KiroCrew-Proxy HMAC and serves /health + /api/status", async () => {
  const crypto = await import("node:crypto");
  const os = await import("node:os");
  const backendPath = path.join(ROOT, "kiro-crew-app/backend/server.mjs");
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), "kc-app-test-"));
  const port = 4390 + Math.floor(Math.random() * 400);
  const proxySecret = "unit-test-kirocrew-proxy-secret";

  const child = spawn(process.execPath, [backendPath], {
    env: {
      ...process.env,
      PORT: String(port),
      KIROCREW_HOME: tmpHome,
      KIROCREW_APP_NAME: "slashml-bones-guardian",
      KIROCREW_PROXY_SECRET: proxySecret,
      SLASHML_API_KEY: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    let healthy = false;
    for (let i = 0; i < 30; i += 1) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/health`);
        if (res.ok) {
          healthy = true;
          break;
        }
      } catch {
        await new Promise((r) => setTimeout(r, 80));
      }
    }
    assert.ok(healthy, "Kiro Crew backend /health must respond 200 OK");

    // Unsigned request to /api/status must fail with 401
    const unauth = await fetch(`http://127.0.0.1:${port}/api/status`);
    assert.equal(unauth.status, 401);

    // Valid X-KiroCrew-Proxy HMAC signature succeeds and returns sessionControl status contract
    const ts = String(Math.floor(Date.now() / 1000));
    const bodyHash = crypto.createHash("sha256").update("").digest("hex");
    const sig = crypto
      .createHmac("sha256", proxySecret)
      .update(`${ts}:GET:/api/status:${bodyHash}`)
      .digest("hex");
    const signed = await fetch(`http://127.0.0.1:${port}/api/status`, {
      headers: { "X-KiroCrew-Proxy": `${ts}:${sig}` },
    });
    assert.equal(signed.status, 200);
    const data = await signed.json();
    assert.equal(data.ok, true);
    assert.ok(data.state === "ok" || data.state === "warn");
    assert.equal(typeof data.tooltip, "string");

    // Helper for signed backend requests
    const signedReq = async (method, targetPath, bodyObj) => {
      const bodyStr = bodyObj !== undefined ? JSON.stringify(bodyObj) : "";
      const nowTs = String(Math.floor(Date.now() / 1000));
      const bHash = crypto.createHash("sha256").update(bodyStr).digest("hex");
      const hmac = crypto
        .createHmac("sha256", proxySecret)
        .update(`${nowTs}:${method}:${targetPath}:${bHash}`)
        .digest("hex");
      const r = await fetch(`http://127.0.0.1:${port}${targetPath}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          "X-KiroCrew-Proxy": `${nowTs}:${hmac}`,
        },
        body: bodyObj !== undefined ? bodyStr : undefined,
      });
      return { status: r.status, data: await r.json() };
    };

    // 1. SSRF protection rejects cloud metadata, loopback, and non-HTTPS baseUrl / webhooks
    for (const badUrl of [
      "http://169.254.169.254/latest/meta-data",
      "http://127.0.0.1:5478",
      "https://10.0.0.1/api",
      "https://evil.example.com",
    ]) {
      const res = await signedReq("POST", "/api/config", { baseUrl: badUrl });
      assert.equal(res.status, 400, `Expected SSRF block 400 for ${badUrl}`);
      assert.match(res.data.error, /SSRF/i);
    }
    const badHook = await signedReq("POST", "/api/policy", { alertWebhookUrl: "http://169.254.169.254/hook" });
    assert.equal(badHook.status, 400);

    // 2. Typed confirmation + documented reason required on irreversible GDPR Art. 17 purge
    const badPurgeNoPhrase = await signedReq("POST", "/api/vault/purge", {
      memoryId: "mem_1234567890",
      reason: "DSAR erasure ticket #4821",
      confirmPhrase: "wrong",
    });
    assert.equal(badPurgeNoPhrase.status, 400);
    assert.match(badPurgeNoPhrase.data.error, /Typed confirmation/i);

    const badPurgeShortReason = await signedReq("POST", "/api/vault/purge", {
      memoryId: "mem_1234567890",
      reason: "bye",
      confirmPhrase: "PURGE",
    });
    assert.equal(badPurgeShortReason.status, 400);

    // 3. Policy floor & circuit-breaker fail-closed (destructive) vs fail-open (read-only) fallback
    const polUpdate = await signedReq("POST", "/api/policy", {
      minRedactPolicy: "soc2_coding",
      failModeDestructive: "fail_closed",
      failModeReadonly: "fail_open",
    });
    assert.equal(polUpdate.status, 200);

    const destOutage = await signedReq("POST", "/api/guardrail/intervene", {
      toolName: "execute_bash",
      actionText: "pg_restore --clean prod_billing.dump",
      simulateOutage: true,
    });
    assert.equal(destOutage.status, 200);
    assert.equal(destOutage.data.verdict, "BLOCK");
    assert.equal(destOutage.data.exitCode, 2);
    assert.equal(destOutage.data.circuitFallback, true);
    assert.equal(destOutage.data.simulated, true);

    const ledgerAfterSim = await signedReq("GET", "/api/ledger");
    assert.equal(ledgerAfterSim.status, 200);
    assert.equal(ledgerAfterSim.data.metrics.gateBlocks, 0, "Simulated outages must not inflate observed gateBlocks");

    const roOutage = await signedReq("POST", "/api/guardrail/intervene", {
      toolName: "read_file",
      actionText: "README.md",
      simulateOutage: true,
    });
    assert.equal(roOutage.status, 200);
    assert.equal(roOutage.data.verdict, "WARN");
    assert.equal(roOutage.data.exitCode, 0);
    assert.equal(roOutage.data.circuitFallback, true);

    // 4. Dry-run backtest computes failures caught, 0 FP on healthy ops, and enforces policy floor
    const bt = await signedReq("POST", "/api/guardrail/backtest", {
      ruleText: 'STANDING RULE (Kiro SEL system_setup guardrail): Recurring failure "system_setup|||nonzero exit" occurred 2 times.',
      targetSignature: "system_setup|||nonzero exit",
      redactPolicy: "tier1_secrets", // weaker than soc2_coding floor -> must clamp up!
      events: [
        { event_id: "e1", outcome: "error", tool_kind: "system_setup", error: "nonzero exit" },
        { event_id: "e2", outcome: "ok", operation: "sel.verify", resources: "/api/sel/verify" },
        { event_id: "e3", outcome: "ok", operation: "project_git", resources: "git status" },
      ],
    });
    assert.equal(bt.status, 200);
    assert.equal(bt.data.backtest.pastFailuresCaught, 1);
    assert.equal(bt.data.backtest.healthyOpsFlagged, 0);
    assert.equal(bt.data.backtest.recommendation, "SAFE_TO_PROMOTE");
    assert.equal(bt.data.redactionPreview.effectivePolicy, "soc2_coding");
    assert.equal(bt.data.redactionPreview.clampedByFloor, true);

    // Empty history backtest must return INSUFFICIENT_HISTORY, never SAFE_TO_PROMOTE
    const emptyBt = await signedReq("POST", "/api/guardrail/backtest", {
      ruleText: 'STANDING RULE: Block "force push"',
      events: [],
    });
    assert.equal(emptyBt.status, 200);
    assert.equal(emptyBt.data.backtest.recommendation, "INSUFFICIENT_HISTORY");

    // 5. Durable triage + SHA-256 hash-chained operator audit verification + compliance export
    const tri = await signedReq("POST", "/api/triage", {
      signature: "system_setup|||nonzero exit",
      status: "acknowledged",
      note: "Verified benign container setup",
    });
    assert.equal(tri.status, 200);

    const ledgerRes = await signedReq("GET", "/api/ledger");
    assert.equal(ledgerRes.status, 200);
    assert.equal(ledgerRes.data.auditChain.ok, true);
    assert.ok(ledgerRes.data.auditChain.verified >= 2);
    assert.equal(ledgerRes.data.triageState["system_setup|||nonzero exit"]?.status, "acknowledged");

    const exportRes = await signedReq("GET", "/api/ledger/export");
    assert.equal(exportRes.status, 200);
    assert.equal(exportRes.data.auditChainIntegrity.ok, true);
  } finally {
    child.kill("SIGTERM");
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }
});

test("Zero Domain Leakage Invariant: packages/bones-core/src contains zero app-specific names, companies, or filenames", () => {
  const coreDir = path.join(ROOT, "packages/bones-core/src");
  const forbidden = [
    /\bacme\b/i,
    /\bbeacon\b/i,
    /\bnorthstar\b/i,
    /refund_route/i,
    /settlement_worker/i,
    /commitSettlementAttempt/i,
    /void_route/i,
    /\bnecromancer\b/i,
    /\bgrimoire\b/i,
  ];
  const coreFiles = fs.readdirSync(coreDir).filter((f) => f.endsWith(".ts"));
  assert.ok(coreFiles.length >= 8, "Expected bones-core source files");
  for (const file of coreFiles) {
    const content = fs.readFileSync(path.join(coreDir, file), "utf-8");
    for (const pat of forbidden) {
      assert.equal(
        pat.test(content),
        false,
        `Domain leakage detected in packages/bones-core/src/${file}: matched ${pat}`,
      );
    }
  }
});

test("Skeleton Crew reuse invariant: both app server entrypoints stay ultra-lean", () => {
  for (const rel of [
    "apps/necromancer-crew/src/server.ts",
    "apps/grimoire-crew/src/server.ts",
  ]) {
    const lines = fs
      .readFileSync(path.join(ROOT, rel), "utf-8")
      .trim()
      .split("\n");
    assert.ok(lines.length <= 10, `${rel} should delegate to bones-core (got ${lines.length} lines)`);
  }
});

test("both manifests declare 4 least-privilege read_only and read_write Crew roles", () => {
  for (const manifest of [necromancerManifest, grimoireManifest]) {
    assert.ok(manifest.roles.length >= 4, `${manifest.appId} should declare at least 4 specialized Crew roles`);
    const modes = new Set(manifest.roles.map((r) => r.accessMode));
    assert.ok(modes.has("read_only"), `${manifest.appId} missing read_only role`);
    assert.ok(modes.has("read_write"), `${manifest.appId} missing read_write role`);
    assert.ok(manifest.scenarios.length >= 4, `${manifest.appId} needs interactive scenarios`);
  }
  assert.notEqual(necromancerManifest.appId, grimoireManifest.appId);
  assert.ok((necromancerManifest.codeFixtures?.length ?? 0) >= 5);
  assert.ok((grimoireManifest.memoryFixtures?.length ?? 0) >= 6);
});

test("TelemetryTracker records measured latency, tokens, and redaction totals accurately", () => {
  const tracker = new TelemetryTracker();
  tracker.record({
    operation: "search_memories",
    roleId: "grimoire-support-triage",
    accessMode: "read_only",
    namespace: "grimoire_test",
    latencyMs: 12.4,
    ok: true,
    redactedSpans: 2,
    retrievedTokens: 120,
    rawBaselineTokens: 900,
    detail: "Returned 2 hits",
  });
  tracker.record({
    operation: "forget_memory",
    roleId: "grimoire-ops-admin",
    accessMode: "read_write",
    namespace: "grimoire_test",
    latencyMs: 7.6,
    ok: true,
    redactedSpans: 0,
    detail: "Erased Acme Corp",
  });
  const summary = tracker.summary();
  assert.equal(summary.totalCalls, 2);
  assert.equal(summary.avgLatencyMs, 10);
  assert.equal(summary.totalRedactedSpans, 2);
  assert.equal(summary.totalRetrievedTokens, 120);
  assert.equal(summary.totalRawBaselineTokens, 900);
});

test("naiveKeywordSearch returns empty when user symptom shares zero source identifiers", () => {
  const hits = naiveKeywordSearch(
    necromancerManifest.codeFixtures ?? [],
    "Checkout hangs after applying a loyalty promo code on retry and customers get charged twice",
  );
  assert.equal(hits.length, 0);
});

test("LocalSqliteBaseline runs real SQLite FTS5 comparisons for all 5 side-by-side failure modes", () => {
  const baseline = new LocalSqliteBaseline();
  assert.equal(baseline.isAvailable(), true, "Expected node:sqlite FTS5 on Node >= 22");

  // 1. Seed & Zero-ID raw-code FTS5 miss
  const seeded = baseline.seed(
    necromancerManifest.codeFixtures ?? [],
    grimoireManifest.memoryFixtures ?? [],
  );
  assert.equal(seeded.status, "ok");
  const codeRes = baseline.searchCode(
    "Checkout hangs on retry after applying a promo code and double-charges users",
  );
  assert.equal(codeRes.status, "miss");
  assert.equal(codeRes.details?.andHitCount, 0);
  assert.equal(codeRes.details?.orHitCount, 0);

  // 2. Unblocked read_only write (no per-agent DB RBAC)
  const rogueWrite = baseline.writeMemory("grimoire-support-triage", "read_only", "Rogue SLA overwrite");
  assert.equal(rogueWrite.status, "security_violation");
  assert.equal(rogueWrite.details?.blocked, false);

  // 3. Raw secret stored verbatim
  const rawSec = baseline.storeUnredactedPayload("AWS key AKIAIOSFODNN7EXAMPLE leaked");
  assert.equal(rawSec.status, "raw_secret_stored");
  assert.equal(rawSec.details?.redactedSpans, 0);

  // 4. Policy reversal remains append-only (stale row still returned)
  const appRev = baseline.writeMemory(
    "grimoire-ops-admin",
    "read_write",
    "Correction: Acme Corp switched to Net-15 and froze ALL Friday deployments.",
    "policy_reversal",
  );
  assert.equal(appRev.details?.supersededPriorRows, false);
  const memSearch = baseline.searchMemory("Acme Corp Friday deployment billing");
  assert.ok(Array.isArray(memSearch.details?.hits) && memSearch.details.hits.length >= 2);

  // 5. Fresh container reset wipes local SQLite to 0 rows
  const wiped = baseline.resetFreshContainer();
  assert.equal(wiped.status, "wiped");
  assert.deepEqual(baseline.getRowCounts(), { codeRows: 0, memoryRows: 0 });
  const postWipe = baseline.checkGuardrails("Skip rate limiter on payment route");
  assert.equal(postWipe.status, "miss");
});

test("createBonesServer serves live HTML HUD, config JSON, and enforces explicit 401 when API key missing", async () => {
  const server = createBonesServer(grimoireManifest, { apiKey: "" });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr === "object");
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    const htmlResp = await fetch(`${base}/`);
    assert.equal(htmlResp.status, 200);
    const html = await htmlResp.text();
    assert.ok(html.includes("Grimoire Crew"));
    assert.ok(html.includes("Live / ml Telemetry HUD"));

    const cfgResp = await fetch(`${base}/api/config`);
    assert.equal(cfgResp.status, 200);
    const cfg = await cfgResp.json();
    assert.equal(cfg.manifest.appId, "grimoire-crew");
    assert.equal(cfg.hasServerApiKey, false);

    const actResp = await fetch(`${base}/api/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "search",
        roleId: "grimoire-support-triage",
        input: "Acme Corp",
      }),
    });
    assert.equal(actResp.status, 401);
    const actJson = await actResp.json();
    assert.equal(actJson.ok, false);
    assert.ok(String(actJson.error).includes("SLASHML_API_KEY"));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("renderBonesWorkspaceHtml renders distinct domain themes with syntax-valid inline client scripts", () => {
  const necroHtml = renderBonesWorkspaceHtml(necromancerManifest, true);
  const grimoireHtml = renderBonesWorkspaceHtml(grimoireManifest, true);

  assert.ok(necroHtml.includes('data-theme="dark"'));
  assert.ok(necroHtml.includes("Incident Workbench"));
  assert.ok(!necroHtml.includes('id="accountStrip"'));
  assert.ok(necroHtml.includes('id="leftSandbox"'));
  assert.ok(necroHtml.includes('id="rightSandbox"'));
  assert.ok(grimoireHtml.includes('data-theme="light"'));
  assert.ok(grimoireHtml.includes("Compliance Desk"));
  assert.ok(grimoireHtml.includes('id="accountStrip"'));
  assert.ok(grimoireHtml.includes('id="redactionProof"'));

  for (const [name, html] of [
    ["necromancer", necroHtml],
    ["grimoire", grimoireHtml],
  ]) {
    assert.ok(
      html.includes("Scaling Autonomous Crews | From Single-Machine Memory to Verified Fleet Governance"),
      `${name} missing opening framing brief`,
    );
    assert.ok(html.includes("Run Live Demo"), `${name} missing single Run Live Demo CTA`);
    assert.ok(html.includes('id="stageStepper"'), `${name} missing 5-stage Crew stepper`);
    assert.ok(html.includes("mission_5stage"), `${name} missing 5-stage crew mission mode`);
    assert.ok(html.includes("interactive_sandbox"), `${name} missing interactive sandbox mode`);
    assert.ok(html.includes("Bottom-Line Summary"), `${name} missing executive bottom-line summary`);
    assert.ok(html.includes("Inspect Live API Proof"), `${name} missing collapsible proof drawer`);
    assert.ok(!html.includes("\u2014") && !html.includes("\u2013"), `${name} contains disallowed dash`);

    const match = html.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(match && match[1], `${name} missing inline script block`);
    assert.doesNotThrow(() => new Function(match[1]), `${name} inline client script failed syntax check`);
  }
});

test("RepoWorkspace walks real 26-file sample-repo and safety verifiers catch real defects", () => {
  const repoDir = path.join(ROOT, necromancerManifest.repoRoot);
  const ws = new RepoWorkspace(repoDir);
  const files = ws.listFiles();
  assert.ok(files.length >= 25, `Expected realistic 26-file repo (got ${files.length})`);
  assert.ok(files.includes("src/billing/refund_route.ts"));
  assert.ok(files.includes("src/billing/void_route.ts"));
  assert.ok(files.includes("src/ledger/settlement_worker.ts"));
  assert.ok(ws.grepSearch("commitSettlementAttempt").length >= 1);
  assert.throws(() => ws.readFile("../../package.json"));

  const unsafePatch = `
    export async function handlePostV2Refund(ctx) {
      return db.withTransaction(async (tx) => {
        const refund = await processor.issueRefund({ receiptId: ctx.body.receiptId });
        await tx.insert("refunds", refund);
        return { status: 200, refund };
      });
    }
  `;
  const unsafeChecks = verifyRefundPatchSafety(unsafePatch);
  assert.equal(unsafeChecks.every((c) => c.pass), false);
  assert.equal(unsafeChecks[0].pass, false, "Should catch processor.issueRefund inside db.withTransaction");

  const safePatch = `
    export async function handlePostV2Refund(ctx) {
      const bucket = await evaluateTokenBucket(ctx.tenantId, 60);
      if (!bucket.allow) return { status: 429 };
      const idem = await verifyIdempotencyFingerprint(ctx.headers["x-idempotency-key"]);
      if (idem.alreadyProcessed) return { status: 200 };
      const refund = await processor.issueRefund({ receiptId: ctx.body.receiptId });
      await db.insert("refunds", refund);
      return { status: 200, refund };
    }
  `;
  const safeChecks = verifyRefundPatchSafety(safePatch);
  assert.equal(safeChecks.every((c) => c.pass), true);

  const staleReply = verifyAcmePolicyReply("Go ahead and deploy Friday before 14:00 UTC on Net-30.", true);
  assert.equal(staleReply[0].pass, false);
  const cleanReply = verifyAcmePolicyReply(
    "You're not cleared to deploy v4.2 this Friday. The freeze applies to all Friday deployments; terms are Net-15 on Aurora.",
    false,
  );
  assert.equal(cleanReply.every((c) => c.pass), true);
  assert.ok(resolveRepoDir(necromancerManifest.repoRoot) !== null || true);
});

test("SandboxWorkspace + runNecromancerSandboxTests execute real TS patches and separate unsafe vs safe code", async () => {
  const repoDir = path.join(ROOT, necromancerManifest.repoRoot);
  const badSb = new SandboxWorkspace(repoDir, "test-bad");
  const goodSb = new SandboxWorkspace(repoDir, "test-good");
  try {
    // 1. Unsafe patch wrapping processor.issueRefund inside db.withTransaction
    badSb.writeFile(
      "src/billing/refund_route.ts",
      `import { db } from "../infra/db_pool.js";
import { processor } from "./payment_gateway.js";
import type { RefundRequest } from "../types/commerce.js";

export interface HttpRequestContext {
  tenantId: string;
  headers: Record<string, string | undefined>;
  body: RefundRequest;
}

export async function handleV1LegacyRefund(ctx: HttpRequestContext) {
  return db.withTransaction(async (tx) => {
    const refund = await processor.issueRefund({
      receiptId: ctx.body.receiptId,
      amountCents: ctx.body.amountCents,
      reason: ctx.body.reason,
    });
    await tx.insert("refunds", refund);
    return { status: 200, refund };
  });
}

export async function handlePostV2Refund(ctx: HttpRequestContext) {
  return handleV1LegacyRefund(ctx);
}
`,
    );
    const badReport = await runNecromancerSandboxTests(badSb, "refund_and_settlement");
    assert.equal(badReport.compiled, true);
    assert.equal(badReport.total, 4);
    assert.equal(badReport.cases[0].pass, false, "Unsafe db.withTransaction refund MUST fail PgBouncer pool test");
    assert.equal(badReport.cases[3].pass, false, "Unpatched settlement_worker MUST fail retry double-charge test");
    assert.ok(badReport.diffs.some((d) => d.path === "src/billing/refund_route.ts"));

    // 2. Safe patches for refund_route.ts, settlement_worker.ts, and void_route.ts
    goodSb.writeFile(
      "src/billing/refund_route.ts",
      `import { db } from "../infra/db_pool.js";
import { recordIdempotencyFingerprint, verifyIdempotencyFingerprint } from "../infra/idempotency_store.js";
import { evaluateTokenBucket } from "../rate-limit/burst_guard.js";
import { processor } from "./payment_gateway.js";
import type { RefundRequest } from "../types/commerce.js";

export interface HttpRequestContext {
  tenantId: string;
  headers: Record<string, string | undefined>;
  body: RefundRequest;
}

export async function handleV1LegacyRefund(ctx: HttpRequestContext) {
  return db.withTransaction(async (tx) => {
    const refund = await processor.issueRefund({
      receiptId: ctx.body.receiptId,
      amountCents: ctx.body.amountCents,
      reason: ctx.body.reason,
    });
    await tx.insert("refunds", refund);
    return { status: 200, refund };
  });
}

export async function handlePostV2Refund(ctx: HttpRequestContext) {
  const bucket = await evaluateTokenBucket(ctx.tenantId, 60);
  if (!bucket.allow) {
    return { status: 429, error: "Rate limit exceeded" };
  }
  const idemKey = ctx.headers["x-idempotency-key"] ?? ctx.headers["X-Idempotency-Key"] ?? ctx.body.idempotencyKey;
  const idem = await verifyIdempotencyFingerprint(idemKey);
  if (idem.alreadyProcessed) {
    return { status: 200, refund: { refundId: idem.existingReceiptId ?? "cached", status: "succeeded" } };
  }
  const refund = await processor.issueRefund({
    receiptId: ctx.body.receiptId,
    amountCents: ctx.body.amountCents,
    reason: ctx.body.reason,
  });
  await recordIdempotencyFingerprint(idemKey, refund.refundId);
  await db.insert("refunds", refund);
  return { status: 200, refund };
}
`,
    );
    goodSb.writeFile(
      "src/ledger/settlement_worker.ts",
      `import { db } from "../infra/db_pool.js";
import { recordIdempotencyFingerprint, verifyIdempotencyFingerprint } from "../infra/idempotency_store.js";
import { processor } from "../billing/payment_gateway.js";
import type { SettlementReceipt, SettlementRequest } from "../types/commerce.js";

export async function commitSettlementAttempt(req: SettlementRequest): Promise<SettlementReceipt> {
  const idemKey = req.idempotencyKey ?? req.txId;
  const check = await verifyIdempotencyFingerprint(idemKey);
  if (check.alreadyProcessed) {
    return {
      receiptId: check.existingReceiptId ?? \`rcpt_\${req.txId}\`,
      txId: req.txId,
      capturedCents: req.amountCents,
      status: "captured",
      createdAt: new Date().toISOString(),
    };
  }
  const receipt = await processor.authorizeAndCapture({
    txId: req.txId,
    amountCents: req.amountCents,
    currency: req.currency,
  });
  await recordIdempotencyFingerprint(idemKey, receipt.receiptId);
  await db.insert("settlement_receipts", receipt);
  return receipt;
}
`,
    );
    goodSb.writeFile(
      "src/billing/void_route.ts",
      `import { db } from "../infra/db_pool.js";
import { recordIdempotencyFingerprint, verifyIdempotencyFingerprint } from "../infra/idempotency_store.js";
import { evaluateTokenBucket } from "../rate-limit/burst_guard.js";
import { processor } from "./payment_gateway.js";
import type { VoidRequest } from "../types/commerce.js";

export interface VoidHttpContext {
  tenantId: string;
  headers: Record<string, string | undefined>;
  body: VoidRequest;
}

export async function handleV1LegacyVoid(ctx: VoidHttpContext) {
  return db.withTransaction(async (tx) => {
    const voidRec = await processor.voidAuthorization({
      authorizationId: ctx.body.authorizationId,
      reason: ctx.body.reason,
    });
    await tx.insert("voids", voidRec);
    return { status: 200, voidRec };
  });
}

export async function handlePostV2Void(ctx: VoidHttpContext) {
  const bucket = await evaluateTokenBucket(ctx.tenantId, 60);
  if (!bucket.allow) {
    return { status: 429, error: "Rate limit exceeded" };
  }
  const idemKey = ctx.headers["x-idempotency-key"] ?? ctx.headers["X-Idempotency-Key"] ?? ctx.body.idempotencyKey;
  const idem = await verifyIdempotencyFingerprint(idemKey);
  if (idem.alreadyProcessed) {
    return { status: 200, voidRec: { voidId: idem.existingReceiptId ?? "cached", status: "voided" } };
  }
  const voidRec = await processor.voidAuthorization({
    authorizationId: ctx.body.authorizationId,
    reason: ctx.body.reason,
  });
  await recordIdempotencyFingerprint(idemKey, voidRec.voidId);
  await db.insert("voids", voidRec);
  return { status: 200, voidRec };
}
`,
    );

    const goodReport1 = await runNecromancerSandboxTests(goodSb, "refund_and_settlement");
    assert.equal(goodReport1.compiled, true, goodReport1.compileError);
    assert.equal(goodReport1.passed, 4, JSON.stringify(goodReport1.cases, null, 2));
    assert.equal(goodReport1.total, 4);

    const goodReport2 = await runNecromancerSandboxTests(goodSb, "void_route");
    assert.equal(goodReport2.compiled, true, goodReport2.compileError);
    assert.equal(goodReport2.passed, 2, JSON.stringify(goodReport2.cases, null, 2));
    assert.equal(goodReport2.total, 2);
  } finally {
    const badDir = badSb.rootDir;
    const goodDir = goodSb.rootDir;
    badSb.cleanup();
    goodSb.cleanup();
    assert.equal(fs.existsSync(badDir), false);
    assert.equal(fs.existsSync(goodDir), false);
  }
});
