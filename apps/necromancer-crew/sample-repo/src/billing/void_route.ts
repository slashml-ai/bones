import { db } from "../infra/db_pool.js";
import { processor } from "./payment_gateway.js";
import type { VoidRequest } from "../types/commerce.js";

export interface VoidHttpContext {
  tenantId: string;
  headers: Record<string, string | undefined>;
  body: VoidRequest;
}

/**
 * Legacy v1 authorization void helper (persisted void rows inside db.withTransaction).
 */
export async function handleV1LegacyVoid(req: VoidRequest) {
  return db.withTransaction(async (tx) => {
    const voided = await processor.voidAuthorization({
      authorizationId: req.authorizationId,
      accountRef: req.accountRef,
      reason: req.reason,
    });
    await tx.insert("voids", {
      voidId: voided.voidId,
      orderId: req.orderId,
      authorizationId: req.authorizationId,
    });
    return { status: 200, voided };
  });
}

/**
 * TODO: Implement POST /api/v2/voids for merchant authorization cancellations.
 */
export async function handlePostV2Void(_ctx: VoidHttpContext) {
  return { status: 501, error: "Not implemented yet" };
}
