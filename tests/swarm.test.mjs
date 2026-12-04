import assert from "node:assert/strict";
import test from "node:test";

import { SWARM_AGENTS } from "../dist/apps/swarm-warroom/src/manifest.js";
import { createSwarmWarroomServer } from "../dist/apps/swarm-warroom/src/server.js";
import { renderSwarmWarroomHtml } from "../dist/apps/swarm-warroom/src/warroom-html.js";
import { createBonesGatewayServer } from "../dist/apps/gateway/src/server.js";
import { SlidingWindowRateLimiter } from "../dist/packages/bones-core/src/index.js";

test("Legion Swarm declares 10 distinct specialized agents with read_only and read_write RBAC", () => {
  assert.equal(SWARM_AGENTS.length, 10);
  const ids = new Set(SWARM_AGENTS.map((a) => a.id));
  assert.equal(ids.size, 10);
  const ro = SWARM_AGENTS.filter((a) => a.accessMode === "read_only");
  const rw = SWARM_AGENTS.filter((a) => a.accessMode === "read_write");
  assert.ok(ro.length >= 5, "Expected least-privilege read_only agents");
  assert.ok(rw.length >= 3, "Expected read_write commander/patch/DPO agents");
});

test("renderSwarmWarroomHtml renders animated SVG topology, Vault Inspector, Gantt timeline, and syntax-valid JS", () => {
  const html = renderSwarmWarroomHtml({
    hasServerApiKey: true,
    hasLlmApiKey: true,
    llmModel: "gpt-6.2-sol",
  });
  assert.ok(html.includes('id="swarmSvg"'));
  assert.ok(html.includes('id="ganttBody"'));
  assert.ok(html.includes('id="pane-vault"'));
  assert.ok(html.includes('id="vaultQueryInput"'));
  assert.ok(html.includes('id="vaultTabBtn"'));
  assert.ok(html.includes('id="vaultRecordsList"'));
  assert.ok(html.includes('id="vaultRefreshBtn"'));
  assert.ok(html.includes('id="vaultActionBanner"'));
  assert.ok(html.includes("/api/swarm/vault/action"));
  assert.ok(html.includes("Undo Restore"));
  assert.ok(html.includes("Confirm GDPR Purge"));
  assert.ok(html.includes("hubClickGroup"));
  assert.ok(html.includes("Launch 10-Agent Swarm"));
  assert.ok(html.includes("10-Agent / ml Governed Swarm"));
  assert.ok(html.includes("10-Agent Local Silos"));
  assert.ok(!html.includes("\u2014") && !html.includes("\u2013"), "Contains disallowed dash");

  const match = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(match && match[1], "Missing inline script block");
  assert.doesNotThrow(() => new Function(match[1]), "Inline swarm script failed syntax check");
});

test("createSwarmWarroomServer serves UI, config, vault query guards, and 401 on missing SLASHML_API_KEY", async () => {
  const server = createSwarmWarroomServer({ apiKey: "" });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr === "object");
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    const htmlRes = await fetch(`${base}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes("Legion Swarm"));
    assert.ok(html.includes('id="pane-vault"'));

    const cfgRes = await fetch(`${base}/api/config`);
    assert.equal(cfgRes.status, 200);
    const cfg = await cfgRes.json();
    assert.equal(cfg.agentCount, 10);
    assert.equal(cfg.hasServerApiKey, false);

    const runRes = await fetch(`${base}/api/swarm/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "slashml" }),
    });
    assert.equal(runRes.status, 401);

    const vqMissingNs = await fetch(`${base}/api/swarm/vault/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "slashml", query: "Acme" }),
    });
    assert.equal(vqMissingNs.status, 400);

    const vqNoKey = await fetch(`${base}/api/swarm/vault/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "slashml", namespace: "swarm_test", query: "Acme" }),
    });
    assert.equal(vqNoKey.status, 401);

    const vqLocal = await fetch(`${base}/api/swarm/vault/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "local", namespace: "swarm_test", query: "Acme" }),
    });
    assert.equal(vqLocal.status, 200);
    const vqData = await vqLocal.json();
    assert.equal(vqData.ok, true);
    assert.equal(vqData.mode, "local");
    assert.equal(vqData.count, 0);
    assert.equal(vqData.exactMatchCount, 0);
    assert.deepEqual(vqData.results, []);

    const vaBadAction = await fetch(`${base}/api/swarm/vault/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "slashml", namespace: "swarm_test", action: "drop_table" }),
    });
    assert.equal(vaBadAction.status, 400);

    const vaNoKey = await fetch(`${base}/api/swarm/vault/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "slashml", namespace: "swarm_test", action: "forget", memoryId: "m1" }),
    });
    assert.equal(vaNoKey.status, 401);

    const vaLocalForget = await fetch(`${base}/api/swarm/vault/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "local", namespace: "swarm_test", action: "forget", memoryId: "local_acct_1" }),
    });
    assert.equal(vaLocalForget.status, 200);
    const vaLocalForgetData = await vaLocalForget.json();
    assert.equal(vaLocalForgetData.ok, true);
    assert.equal(vaLocalForgetData.undoToken, null);
    assert.ok(String(vaLocalForgetData.warning || "").includes("no undo_token"));

    const vaLocalUndo = await fetch(`${base}/api/swarm/vault/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "local", namespace: "swarm_test", action: "undo", undoToken: "fake_tok" }),
    });
    assert.equal(vaLocalUndo.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("SlidingWindowRateLimiter + createBonesGatewayServer mount all 3 apps under one URL with 429 protection", async () => {
  const rl = new SlidingWindowRateLimiter({ maxHits: 2, windowMs: 60_000 });
  assert.equal(rl.check("1.2.3.4", 1000).allowed, true);
  assert.equal(rl.check("1.2.3.4", 2000).allowed, true);
  const third = rl.check("1.2.3.4", 3000);
  assert.equal(third.allowed, false);
  assert.ok(third.resetInSec >= 57);
  assert.equal(rl.check("1.2.3.4", 62_000).allowed, true);

  const gw = createBonesGatewayServer({ apiKey: "", maxRunsPerHour: 2 });
  await new Promise((resolve) => gw.listen(0, "127.0.0.1", resolve));
  const addr = gw.address();
  assert.ok(addr && typeof addr === "object");
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    const hz = await fetch(`${base}/healthz`);
    assert.equal(hz.status, 200);
    const hzJson = await hz.json();
    assert.equal(hzJson.ok, true);
    assert.deepEqual(hzJson.apps, ["swarm-warroom", "necromancer-crew", "grimoire-crew"]);

    const rootHtml = await (await fetch(`${base}/`)).text();
    assert.ok(rootHtml.includes("Legion Swarm"));
    assert.ok(rootHtml.includes('href="/necromancer"'));
    assert.ok(rootHtml.includes('href="/grimoire"'));

    const necroHtml = await (await fetch(`${base}/necromancer`)).text();
    assert.ok(necroHtml.includes("Necromancer Crew"));
    assert.ok(necroHtml.includes('const API_BASE = "/necromancer"'));

    const grimoireHtml = await (await fetch(`${base}/grimoire`)).text();
    assert.ok(grimoireHtml.includes("Grimoire Crew"));
    assert.ok(grimoireHtml.includes('const API_BASE = "/grimoire"'));

    const necroCfg = await (await fetch(`${base}/necromancer/api/config`)).json();
    assert.equal(necroCfg.manifest.appId, "necromancer-crew");
    assert.equal(necroCfg.basePath, "/necromancer");

    const grimoireCfg = await (await fetch(`${base}/grimoire/api/config`)).json();
    assert.equal(grimoireCfg.manifest.appId, "grimoire-crew");
    assert.equal(grimoireCfg.basePath, "/grimoire");
  } finally {
    await new Promise((resolve) => gw.close(resolve));
  }
});
