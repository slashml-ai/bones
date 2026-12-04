import { db } from "../infra/db_pool.js";
import { processor } from "../billing/payment_gateway.js";
import { applyVoucherMarkdown } from "../discounts/voucher_calculator.js";
import type { CaptureReceipt, SettlementRequest } from "../types/commerce.js";

/**
 * Executes card settlement against the upstream processor, computes voucher markdowns,
 * and appends a ledger journal entry.
 */
export async function commitSettlementAttempt(req: SettlementRequest): Promise<CaptureReceipt> {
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
}
