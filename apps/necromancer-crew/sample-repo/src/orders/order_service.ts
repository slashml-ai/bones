import { db } from "../infra/db_pool.js";
import { withExponentialRetry } from "../infra/retry_policy.js";
import { commitSettlementAttempt } from "../ledger/settlement_worker.js";
import { emitAuditEvent } from "../infra/audit_logger.js";

export interface PlaceOrderInput {
  orderId: string;
  accountRef: string;
  grossCents: number;
  voucherCode?: string;
  idempotencyKey?: string;
}

/**
 * Orchestrates order creation and invokes settlement retry wrapper.
 * Wraps the local order state write inside a DB transaction.
 */
export async function finalizeOrderPlacement(input: PlaceOrderInput) {
  return db.withTransaction(async (tx) => {
    await tx.insert("orders", {
      orderId: input.orderId,
      accountRef: input.accountRef,
      status: "pending_settlement",
      grossCents: input.grossCents,
    });

    const receipt = await withExponentialRetry(
      () =>
        commitSettlementAttempt({
          txId: `tx_${input.orderId}`,
          orderId: input.orderId,
          accountRef: input.accountRef,
          grossCents: input.grossCents,
          voucherSpec: input.voucherCode,
          idempotencyKey: input.idempotencyKey,
        }),
      2,
    );

    await emitAuditEvent("order.settled", {
      orderId: input.orderId,
      receiptId: receipt.receiptId,
    });

    return { orderId: input.orderId, receiptId: receipt.receiptId, status: "paid" };
  });
}
