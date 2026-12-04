import { validatePromoCode } from "../discounts/promo_validator.js";
import { computeCartTotals } from "./cart_totals.js";
import { finalizeOrderPlacement } from "../orders/order_service.js";

export interface CheckoutHttpBody {
  orderId: string;
  accountRef: string;
  lineItemsCents: number[];
  promoCode?: string;
  idempotencyKey?: string;
}

/**
 * Handles POST /api/checkout submissions from the storefront UI.
 * Validates promo codes, computes totals, and delegates placement to order_service.
 */
export async function handleCheckoutSubmit(body: CheckoutHttpBody) {
  const totals = computeCartTotals(body.lineItemsCents);
  let verifiedVoucher: string | undefined;

  if (body.promoCode) {
    const promo = validatePromoCode(body.promoCode, totals.subtotalCents);
    if (!promo.valid) {
      return { status: 400, error: promo.reason ?? "Invalid promo code" };
    }
    verifiedVoucher = promo.normalizedCode;
  }

  const placed = await finalizeOrderPlacement({
    orderId: body.orderId,
    accountRef: body.accountRef,
    grossCents: totals.totalCents,
    voucherCode: verifiedVoucher,
    idempotencyKey: body.idempotencyKey,
  });

  return { status: 200, order: placed };
}
