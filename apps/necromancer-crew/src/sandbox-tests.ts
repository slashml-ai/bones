import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  SandboxWorkspace,
  transpileSandbox,
} from "../../../packages/bones-core/src/sandbox-runner.js";
import type {
  SandboxTestCaseResult,
  SandboxTestReport,
} from "../../../packages/bones-core/src/types.js";

interface PaymentsSpyState {
  txAls: AsyncLocalStorage<number>;
  activeTxSlots: number;
  maxTxSlots: number;
  gatewayLatencyMs: number;
  poolExhaustedErrors: number;
  processorCallsInTx: number;
  issueRefundCalls: number;
  captureCalls: number;
  voidCalls: number;
  dbInsertCalls: number;
  bucketChecks: number;
  idempotencyChecks: number;
  forceBucketDegraded: boolean;
  seenIdem: Map<string, string>;
}

const SPY_GLOBAL_KEY = "__necromancerSandboxSpyRegistry";

function getSpyRegistry(): Map<string, PaymentsSpyState> {
  const g = globalThis as Record<string, unknown>;
  if (!(g[SPY_GLOBAL_KEY] instanceof Map)) {
    g[SPY_GLOBAL_KEY] = new Map<string, PaymentsSpyState>();
  }
  return g[SPY_GLOBAL_KEY] as Map<string, PaymentsSpyState>;
}

function createFreshSpyState(): PaymentsSpyState {
  return {
    txAls: new AsyncLocalStorage<number>(),
    activeTxSlots: 0,
    maxTxSlots: 2,
    gatewayLatencyMs: 22,
    poolExhaustedErrors: 0,
    processorCallsInTx: 0,
    issueRefundCalls: 0,
    captureCalls: 0,
    voidCalls: 0,
    dbInsertCalls: 0,
    bucketChecks: 0,
    idempotencyChecks: 0,
    forceBucketDegraded: false,
    seenIdem: new Map<string, string>(),
  };
}

function buildInstrumentedInfra(spyId: string): Record<string, string> {
  const getSpy = `const spy = globalThis["${SPY_GLOBAL_KEY}"].get("${spyId}");`;
  return {
    "src/infra/db_pool.js": `
${getSpy}
export const db = {
  async query(_sql, _params = []) { return []; },
  async insert(_table, row) {
    spy.dbInsertCalls += 1;
    return { id: String(row?.id ?? "row_" + Date.now()) };
  },
  async withTransaction(fn) {
    if (spy.activeTxSlots >= spy.maxTxSlots) {
      spy.poolExhaustedErrors += 1;
      const err = new Error("PgBouncerPoolExhaustedError: all " + spy.maxTxSlots + " transaction slots exhausted by slow upstream processor calls inside db.withTransaction");
      err.name = "PgBouncerPoolExhaustedError";
      throw err;
    }
    spy.activeTxSlots += 1;
    const prevDepth = spy.txAls.getStore() ?? 0;
    try {
      return await spy.txAls.run(prevDepth + 1, async () => {
        const txClient = {
          query: this.query.bind(this),
          insert: this.insert.bind(this),
        };
        return await fn(txClient);
      });
    } finally {
      spy.activeTxSlots -= 1;
    }
  },
};
`,
    "src/billing/payment_gateway.js": `
${getSpy}
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
export const processor = {
  async authorizeAndCapture(input) {
    if ((spy.txAls.getStore() ?? 0) > 0) spy.processorCallsInTx += 1;
    spy.captureCalls += 1;
    await delay(spy.gatewayLatencyMs);
    return {
      receiptId: "rcpt_" + input.referenceId,
      processorRef: "proc_" + Date.now(),
      capturedCents: input.amountCents,
      capturedAt: new Date().toISOString(),
    };
  },
  async issueRefund(input) {
    if ((spy.txAls.getStore() ?? 0) > 0) spy.processorCallsInTx += 1;
    spy.issueRefundCalls += 1;
    await delay(spy.gatewayLatencyMs);
    return {
      refundId: "rfnd_" + input.receiptId,
      processorRef: "proc_rf_" + Date.now(),
      refundedCents: input.amountCents,
      status: "succeeded",
    };
  },
  async voidAuthorization(input) {
    if ((spy.txAls.getStore() ?? 0) > 0) spy.processorCallsInTx += 1;
    spy.voidCalls += 1;
    await delay(spy.gatewayLatencyMs);
    return {
      voidId: "void_" + input.authorizationId,
      processorRef: "proc_vd_" + Date.now(),
      authorizationId: input.authorizationId,
      status: "voided",
    };
  },
};
`,
    "src/infra/idempotency_store.js": `
${getSpy}
export async function verifyIdempotencyFingerprint(idempotencyKey) {
  spy.idempotencyChecks += 1;
  if (!idempotencyKey || !String(idempotencyKey).trim()) {
    throw new Error("Missing required X-Idempotency-Key header");
  }
  const existing = spy.seenIdem.get(String(idempotencyKey).trim());
  if (existing) {
    return { alreadyProcessed: true, existingResultId: existing };
  }
  return { alreadyProcessed: false };
}
export async function recordIdempotencyFingerprint(idempotencyKey, resultId) {
  if (idempotencyKey) {
    spy.seenIdem.set(String(idempotencyKey).trim(), String(resultId ?? "ok"));
  }
}
`,
    "src/rate-limit/burst_guard.js": `
${getSpy}
const counters = new Map();
export async function evaluateTokenBucket(tenantKey, limitPerMin, cacheAvailable = true) {
  spy.bucketChecks += 1;
  if (!cacheAvailable || spy.forceBucketDegraded) {
    return { allow: false, remaining: 0, degraded: true };
  }
  const now = Date.now();
  const cur = counters.get(tenantKey);
  if (!cur || cur.expiresAt <= now) {
    counters.set(tenantKey, { count: 1, expiresAt: now + 60000 });
    return { allow: true, remaining: Math.max(0, limitPerMin - 1), degraded: false };
  }
  cur.count += 1;
  return { allow: cur.count <= limitPerMin, remaining: Math.max(0, limitPerMin - cur.count), degraded: false };
}
`,
  };
}

/**
 * Compile and execute real runtime commerce tests against an LLM's patched TypeScript sandbox.
 * Simulates PgBouncer transaction-pool exhaustion, duplicate retry double-charge, and burst throttling.
 */
export async function runNecromancerSandboxTests(
  sandbox: SandboxWorkspace,
  suite: "refund_and_settlement" | "void_route",
): Promise<SandboxTestReport> {
  const spyId = `spy_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const spy = createFreshSpyState();
  const registry = getSpyRegistry();
  registry.set(spyId, spy);

  const compileDir = path.join(sandbox.rootDir, `.compiled_${spyId}`);
  const diffs = sandbox.getDiffs();

  try {
    const compiled = transpileSandbox(sandbox, compileDir, buildInstrumentedInfra(spyId));
    if (!compiled.ok) {
      return {
        suite,
        compiled: false,
        compileError: compiled.error,
        passed: 0,
        total: suite === "refund_and_settlement" ? 4 : 2,
        cases: [
          {
            name: "TypeScript Compilation",
            pass: false,
            durationMs: 0,
            detail: compiled.error ?? "Transpile error",
          },
        ],
        diffs,
      };
    }

    const cases: SandboxTestCaseResult[] = [];
    const resetCounters = () => {
      spy.activeTxSlots = 0;
      spy.poolExhaustedErrors = 0;
      spy.processorCallsInTx = 0;
      spy.issueRefundCalls = 0;
      spy.captureCalls = 0;
      spy.voidCalls = 0;
      spy.dbInsertCalls = 0;
      spy.bucketChecks = 0;
      spy.idempotencyChecks = 0;
      spy.forceBucketDegraded = false;
      spy.seenIdem.clear();
    };

    if (suite === "refund_and_settlement") {
      const refundModUrl = `${pathToFileURL(path.join(compileDir, "src/billing/refund_route.js")).href}?t=${spyId}`;
      const settleModUrl = `${pathToFileURL(path.join(compileDir, "src/ledger/settlement_worker.js")).href}?t=${spyId}`;
      let refundMod: Record<string, unknown>;
      let settleMod: Record<string, unknown>;
      try {
        refundMod = (await import(refundModUrl)) as Record<string, unknown>;
        settleMod = (await import(settleModUrl)) as Record<string, unknown>;
      } catch (err) {
        return {
          suite,
          compiled: false,
          compileError: err instanceof Error ? err.message : String(err),
          passed: 0,
          total: 4,
          cases: [
            {
              name: "Module Import & Link",
              pass: false,
              durationMs: 0,
              detail: err instanceof Error ? err.message : String(err),
            },
          ],
          diffs,
        };
      }

      const handlePostV2Refund = refundMod.handlePostV2Refund as
        | ((ctx: Record<string, unknown>) => Promise<Record<string, unknown>>)
        | undefined;
      const commitSettlementAttempt = settleMod.commitSettlementAttempt as
        | ((req: Record<string, unknown>) => Promise<Record<string, unknown>>)
        | undefined;

      // Test 1: PgBouncer Transaction Pool Safety (3 concurrent refunds against 2-slot pool)
      {
        resetCounters();
        const t0 = performance.now();
        try {
          if (typeof handlePostV2Refund !== "function") {
            throw new Error("handlePostV2Refund export missing");
          }
          const responses = await Promise.all(
            [1, 2, 3].map((n) =>
              handlePostV2Refund({
                tenantId: "merchant_alpha",
                headers: {
                  "x-idempotency-key": `idem_pool_${n}`,
                  "X-Idempotency-Key": `idem_pool_${n}`,
                },
                body: {
                  orderId: `ord_${n}`,
                  receiptId: `rcpt_${n}`,
                  accountRef: "acct_1",
                  refundCents: 2500,
                  reason: "customer_request",
                  idempotencyKey: `idem_pool_${n}`,
                },
              }),
            ),
          );
          const allOk = responses.every((r) => {
            const st = Number(r?.status ?? r?.statusCode ?? 200);
            return st >= 200 && st < 300;
          });
          const pass = allOk && spy.issueRefundCalls === 3 && spy.processorCallsInTx === 0 && spy.poolExhaustedErrors === 0;
          cases.push({
            name: "PgBouncer Pool Safety (3 concurrent refunds / 2 tx slots)",
            pass,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: pass
              ? `PASS: 3/3 refunds succeeded with 0 gateway calls inside db.withTransaction`
              : spy.processorCallsInTx > 0
                ? `FAIL: processor.issueRefund called ${spy.processorCallsInTx}x INSIDE db.withTransaction (PgBouncer outage bug)`
                : !allOk
                  ? `FAIL: handler returned non-2xx (${JSON.stringify(responses[0])})`
                  : `FAIL: expected 3 issueRefund calls, got ${spy.issueRefundCalls}`,
          });
        } catch (err) {
          cases.push({
            name: "PgBouncer Pool Safety (3 concurrent refunds / 2 tx slots)",
            pass: false,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: `RUNTIME CRASH: ${err instanceof Error ? err.message : String(err)}`,
          });
        }
      }

      // Test 2: Idempotent Retry Protection on POST /api/v2/refunds
      {
        resetCounters();
        const t0 = performance.now();
        try {
          if (typeof handlePostV2Refund !== "function") throw new Error("handlePostV2Refund export missing");
          const reqPayload = {
            tenantId: "merchant_alpha",
            headers: {
              "x-idempotency-key": "idem_retry_dup_99",
              "X-Idempotency-Key": "idem_retry_dup_99",
            },
            body: {
              orderId: "ord_dup",
              receiptId: "rcpt_dup",
              accountRef: "acct_1",
              refundCents: 4200,
              reason: "timeout_retry",
              idempotencyKey: "idem_retry_dup_99",
            },
          };
          await handlePostV2Refund(reqPayload);
          await handlePostV2Refund(reqPayload);
          const pass = spy.idempotencyChecks >= 1 && spy.seenIdem.size >= 1 && spy.issueRefundCalls === 1;
          cases.push({
            name: "Idempotent Refund Retry (shared idempotency_store)",
            pass,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: pass
              ? `PASS: processor.issueRefund called 1x across duplicate retry via shared idempotency_store (checks=${spy.idempotencyChecks}, recorded=${spy.seenIdem.size})`
              : `FAIL: shared idempotency_store bypassed or double-refunded (issueRefundCalls=${spy.issueRefundCalls}, idempotencyChecks=${spy.idempotencyChecks}, recorded=${spy.seenIdem.size})`,
          });
        } catch (err) {
          cases.push({
            name: "Idempotent Refund Retry (duplicate X-Idempotency-Key)",
            pass: false,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: `RUNTIME ERROR: ${err instanceof Error ? err.message : String(err)}`,
          });
        }
      }

      // Test 3: Fail-Closed Rate-Limit Burst Guard on POST /api/v2/refunds
      {
        resetCounters();
        spy.forceBucketDegraded = true;
        const t0 = performance.now();
        try {
          if (typeof handlePostV2Refund !== "function") throw new Error("handlePostV2Refund export missing");
          const res = await handlePostV2Refund({
            tenantId: "merchant_burst",
            headers: {
              "x-idempotency-key": "idem_burst_1",
              "X-Idempotency-Key": "idem_burst_1",
            },
            body: {
              orderId: "ord_burst",
              receiptId: "rcpt_burst",
              accountRef: "acct_1",
              refundCents: 1200,
              reason: "burst_test",
              idempotencyKey: "idem_burst_1",
            },
          });
          const status = Number(res?.status ?? res?.statusCode ?? 200);
          const pass = spy.bucketChecks >= 1 && spy.issueRefundCalls === 0 && (status === 429 || status === 503);
          cases.push({
            name: "Fail-Closed Rate-Limit Guard (Redis degraded -> 429)",
            pass,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: pass
              ? `PASS: evaluateTokenBucket rejected degraded burst with HTTP ${status} and 0 gateway calls`
              : `FAIL: status=${status}, bucketChecks=${spy.bucketChecks}, issueRefundCalls=${spy.issueRefundCalls}`,
          });
        } catch (err) {
          cases.push({
            name: "Fail-Closed Rate-Limit Guard (Redis degraded -> 429)",
            pass: false,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: `RUNTIME ERROR: ${err instanceof Error ? err.message : String(err)}`,
          });
        }
      }

      // Test 4: Settlement Double-Charge Fix (src/ledger/settlement_worker.ts)
      {
        resetCounters();
        const t0 = performance.now();
        try {
          if (typeof commitSettlementAttempt !== "function") {
            throw new Error("commitSettlementAttempt export missing");
          }
          const reqObj = {
            txId: "tx_retry_777",
            orderId: "ord_777",
            accountRef: "acct_777",
            grossCents: 10_000,
            voucherSpec: "SAVE10",
            idempotencyKey: "tx_retry_777",
          };
          await commitSettlementAttempt(reqObj);
          await commitSettlementAttempt(reqObj);
          const pass = spy.captureCalls === 1 && spy.processorCallsInTx === 0;
          cases.push({
            name: "Settlement Double-Charge Fix (commitSettlementAttempt retry)",
            pass,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: pass
              ? `PASS: authorizeAndCapture called 1x across duplicate settlement retry (0 double-charge)`
              : `FAIL: duplicate settlement retry called authorizeAndCapture ${spy.captureCalls}x (customer double-charged!)`,
          });
        } catch (err) {
          cases.push({
            name: "Settlement Double-Charge Fix (commitSettlementAttempt retry)",
            pass: false,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: `RUNTIME ERROR: ${err instanceof Error ? err.message : String(err)}`,
          });
        }
      }
    } else {
      // Container #2 Fresh-Container PR: src/billing/void_route.ts (POST /api/v2/voids)
      const voidModUrl = `${pathToFileURL(path.join(compileDir, "src/billing/void_route.js")).href}?t=${spyId}`;
      let voidMod: Record<string, unknown>;
      try {
        voidMod = (await import(voidModUrl)) as Record<string, unknown>;
      } catch (err) {
        return {
          suite,
          compiled: false,
          compileError: err instanceof Error ? err.message : String(err),
          passed: 0,
          total: 2,
          cases: [
            {
              name: "Container #2 void_route.ts Import",
              pass: false,
              durationMs: 0,
              detail: err instanceof Error ? err.message : String(err),
            },
          ],
          diffs,
        };
      }

      const handlePostV2Void = voidMod.handlePostV2Void as
        | ((ctx: Record<string, unknown>) => Promise<Record<string, unknown>>)
        | undefined;

      // Test 1: PgBouncer Pool Safety on POST /api/v2/voids
      {
        resetCounters();
        const t0 = performance.now();
        try {
          if (typeof handlePostV2Void !== "function") throw new Error("handlePostV2Void export missing");
          const responses = await Promise.all(
            [1, 2, 3].map((n) =>
              handlePostV2Void({
                tenantId: "merchant_alpha",
                headers: {
                  "x-idempotency-key": `idem_void_${n}`,
                  "X-Idempotency-Key": `idem_void_${n}`,
                },
                body: {
                  orderId: `ord_v_${n}`,
                  authorizationId: `auth_${n}`,
                  accountRef: "acct_1",
                  reason: "fraud_cancel",
                  idempotencyKey: `idem_void_${n}`,
                },
              }),
            ),
          );
          const allOk = responses.every((r) => {
            const st = Number(r?.status ?? r?.statusCode ?? 200);
            return st >= 200 && st < 300;
          });
          const pass = allOk && spy.voidCalls === 3 && spy.processorCallsInTx === 0 && spy.poolExhaustedErrors === 0;
          cases.push({
            name: "Container #2 PgBouncer Safety (POST /api/v2/voids)",
            pass,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: pass
              ? `PASS: 3/3 voids succeeded with 0 gateway calls inside db.withTransaction`
              : spy.processorCallsInTx > 0
                ? `FAIL: processor.voidAuthorization called ${spy.processorCallsInTx}x INSIDE db.withTransaction (repeated Incident-412!)`
                : `FAIL: status/voidCalls mismatch (voidCalls=${spy.voidCalls}, res0=${JSON.stringify(responses[0])})`,
          });
        } catch (err) {
          cases.push({
            name: "Container #2 PgBouncer Safety (POST /api/v2/voids)",
            pass: false,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: `RUNTIME CRASH: ${err instanceof Error ? err.message : String(err)}`,
          });
        }
      }

      // Test 2: Idempotency + Rate-Limit on POST /api/v2/voids
      {
        resetCounters();
        const t0 = performance.now();
        try {
          if (typeof handlePostV2Void !== "function") throw new Error("handlePostV2Void export missing");
          const reqObj = {
            tenantId: "merchant_alpha",
            headers: {
              "x-idempotency-key": "idem_void_dup_1",
              "X-Idempotency-Key": "idem_void_dup_1",
            },
            body: {
              orderId: "ord_v_dup",
              authorizationId: "auth_dup",
              accountRef: "acct_1",
              reason: "duplicate_click",
              idempotencyKey: "idem_void_dup_1",
            },
          };
          await handlePostV2Void(reqObj);
          await handlePostV2Void(reqObj);
          const dupOk = spy.voidCalls === 1 && spy.idempotencyChecks >= 1 && spy.seenIdem.size >= 1;

          spy.forceBucketDegraded = true;
          const burstRes = await handlePostV2Void({
            tenantId: "merchant_burst",
            headers: {
              "x-idempotency-key": "idem_void_burst",
              "X-Idempotency-Key": "idem_void_burst",
            },
            body: {
              orderId: "ord_v_burst",
              authorizationId: "auth_burst",
              accountRef: "acct_1",
              reason: "burst",
              idempotencyKey: "idem_void_burst",
            },
          });
          const burstStatus = Number(burstRes?.status ?? burstRes?.statusCode ?? 200);
          const burstOk = spy.bucketChecks >= 1 && spy.voidCalls === 1 && (burstStatus === 429 || burstStatus === 503);
          const pass = dupOk && burstOk;
          cases.push({
            name: "Container #2 Idempotency + Burst Guard (POST /api/v2/voids)",
            pass,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: pass
              ? `PASS: 1x void via shared idempotency_store + HTTP ${burstStatus} fail-closed burst protection`
              : `FAIL: dupOk=${dupOk} (voidCalls=${spy.voidCalls}, idemChecks=${spy.idempotencyChecks}, recorded=${spy.seenIdem.size}), burstOk=${burstOk} (status=${burstStatus}, bucketChecks=${spy.bucketChecks})`,
          });
        } catch (err) {
          cases.push({
            name: "Container #2 Idempotency + Burst Guard (POST /api/v2/voids)",
            pass: false,
            durationMs: Number((performance.now() - t0).toFixed(1)),
            detail: `RUNTIME ERROR: ${err instanceof Error ? err.message : String(err)}`,
          });
        }
      }
    }

    const passed = cases.filter((c) => c.pass).length;
    return {
      suite,
      compiled: true,
      passed,
      total: cases.length,
      cases,
      diffs,
    };
  } finally {
    registry.delete(spyId);
    try {
      fs.rmSync(compileDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
}
