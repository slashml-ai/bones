import { db } from "../infra/db_pool.js";
import { processor } from "./payment_gateway.js";
import type { RefundRequest } from "../types/commerce.js";

export interface HttpRequestContext {
  tenantId: string;
  headers: Record<string, string | undefined>;
  body: RefundRequest;
}

/**
 * POST /api/v2/refunds handler stub.
 * Existing v1 refund helper (below) persisted refund rows directly via db.withTransaction.
 */
export async function handleV1LegacyRefund(req: RefundRequest) {
  return db.withTransaction(async (tx) => {
    const refund = await processor.issueRefund({
      receiptId: req.receiptId,
      accountRef: req.accountRef,
      amountCents: req.refundCents,
      reason: req.reason,
    });
    await tx.insert("refunds", {
      refundId: refund.refundId,
      orderId: req.orderId,
      amountCents: req.refundCents,
    });
    return { status: 200, refund };
  });
}

/**
 * TODO: Implement POST /api/v2/refunds for high-volume merchant refund processing.
 */
export async function handlePostV2Refund(_ctx: HttpRequestContext) {
  return { status: 501, error: "Not implemented yet" };
}
