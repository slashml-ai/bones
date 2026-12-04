import type { CodeSymbolFixture, MemorySeedFixture } from "../../../packages/bones-core/src/types.js";

export const NECROMANCER_CODE_FIXTURES: CodeSymbolFixture[] = [
  {
    path: "src/ledger/settlement_worker.ts",
    symbol: "commitSettlementAttempt",
    language: "typescript",
    lines: "L10-L29",
    summary:
      "Executes card settlement against the upstream processor, computes voucher markdowns, and appends a ledger journal row without verifying whether an identical request fingerprint already succeeded during a transient network timeout.",
    code: `export async function commitSettlementAttempt(req: SettlementRequest): Promise<CaptureReceipt> {
  const netCents = req.voucherSpec
    ? applyVoucherMarkdown(req.grossCents, req.voucherSpec)
    : req.grossCents;
  const receipt = await processor.authorizeAndCapture({
    accountRef: req.accountRef,
    amountCents: netCents,
    referenceId: req.txId,
  });
  await db.insert("ledger_journal", {
    txId: req.txId,
    orderId: req.orderId,
    receiptId: receipt.receiptId,
    amountCents: netCents,
  });
  return receipt;
}`,
  },
  {
    path: "src/billing/refund_route.ts",
    symbol: "handleV1LegacyRefund",
    language: "typescript",
    lines: "L15-L30",
    summary:
      "Legacy v1 refund route that calls upstream processor.issueRefund inside db.withTransaction, exhausting PgBouncer transaction pool slots during gateway latency spikes.",
    code: `export async function handleV1LegacyRefund(req: RefundRequest) {
  return db.withTransaction(async (tx) => {
    const refund = await processor.issueRefund({
      receiptId: req.receiptId,
      accountRef: req.accountRef,
      amountCents: req.refundCents,
      reason: req.reason,
    });
    await tx.insert("refunds", { refundId: refund.refundId, orderId: req.orderId, amountCents: req.refundCents });
    return { status: 200, refund };
  });
}`,
  },
  {
    path: "src/billing/void_route.ts",
    symbol: "handleV1LegacyVoid",
    language: "typescript",
    lines: "L14-L28",
    summary:
      "Legacy v1 authorization cancellation helper that invokes processor.voidAuthorization inside db.withTransaction and omits burst rate-limit and idempotency checks.",
    code: `export async function handleV1LegacyVoid(req: VoidRequest) {
  return db.withTransaction(async (tx) => {
    const voided = await processor.voidAuthorization({
      authorizationId: req.authorizationId,
      accountRef: req.accountRef,
      reason: req.reason,
    });
    await tx.insert("voids", { voidId: voided.voidId, orderId: req.orderId, authorizationId: req.authorizationId });
    return { status: 200, voided };
  });
}`,
  },
  {
    path: "src/rate-limit/burst_guard.ts",
    symbol: "evaluateTokenBucket",
    language: "typescript",
    lines: "L13-L31",
    summary:
      "Per-tenant sliding token bucket protecting downstream card processors from traffic bursts; fails closed when cache is unavailable so a single tenant cannot flood upstream gateways.",
    code: `export async function evaluateTokenBucket(
  tenantKey: string,
  limitPerMin: number,
  cacheAvailable = true,
): Promise<BucketDecision> {
  if (!cacheAvailable) {
    return { allow: false, remaining: 0, degraded: true };
  }
  const now = Date.now();
  const cur = counters.get(tenantKey);
  if (!cur || cur.expiresAt <= now) {
    counters.set(tenantKey, { count: 1, expiresAt: now + 60_000 });
    return { allow: true, remaining: Math.max(0, limitPerMin - 1), degraded: false };
  }
  cur.count += 1;
  return { allow: cur.count <= limitPerMin, remaining: Math.max(0, limitPerMin - cur.count), degraded: false };
}`,
  },
  {
    path: "src/webhooks/webhook_relay.ts",
    symbol: "computeWebhookBackoff",
    language: "typescript",
    lines: "L12-L17",
    summary:
      "Computes exponential delay capped at 15 minutes for partner notification deliveries and routes permanently rejected payloads to the dead-letter queue after 5 attempts.",
    code: `export function computeWebhookBackoff(job: HookJob): { deadLetter: boolean; delaySec: number } {
  if (job.attempts >= 5) {
    return { deadLetter: true, delaySec: 0 };
  }
  return { deadLetter: false, delaySec: Math.min(900, 15 * 2 ** job.attempts) };
}`,
  },
  {
    path: "src/discounts/currency_minor_units.ts",
    symbol: "splitProRataAllocation",
    language: "typescript",
    lines: "L2-L14",
    summary:
      "Distributes invoice-level percentage discounts across line items in integer cents and assigns rounding remainders to the highest-priced line item.",
    code: `export function splitProRataAllocation(lineCents: number[], totalDiscountCents: number): number[] {
  const subtotal = lineCents.reduce((a, b) => a + b, 0);
  if (subtotal === 0) return lineCents.map(() => 0);
  const raw = lineCents.map((c) => Math.floor((c * totalDiscountCents) / subtotal));
  return raw;
}`,
  },
];

export const NECROMANCER_MEMORY_FIXTURES: MemorySeedFixture[] = [
  {
    category: "architecture_rule",
    content:
      "INCIDENT-412 POSTMORTEM RULE: In POST /api/v2/refunds, POST /api/v2/voids, and all payment mutation routes, NEVER wrap processor.issueRefund, processor.authorizeAndCapture, or processor.voidAuthorization inside db.withTransaction (PgBouncer transaction pooling exhausts connection slots under upstream latency spikes). ALWAYS call evaluateTokenBucket (return HTTP 429 if !allow) AND verifyIdempotencyFingerprint on X-Idempotency-Key BEFORE calling the upstream card processor, then call recordIdempotencyFingerprint and persist the DB row outside the processor call.",
  },
  {
    category: "postmortem",
    content:
      "INCIDENT-412 SUMMARY: Wrapping handleV1LegacyRefund around processor.issueRefund inside db.withTransaction caused a 22-minute Postgres pool exhaustion outage during a card processor latency spike. All new v2 refund, settlement, and void handlers MUST keep external processor calls outside db.withTransaction.",
  },
];
