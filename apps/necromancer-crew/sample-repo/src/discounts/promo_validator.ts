export interface PromoCheckResult {
  valid: boolean;
  normalizedCode?: string;
  reason?: string;
}

const ACTIVE_PROMO_CODES = new Set(["LOYALTY10", "SPRING15", "VIP20", "WELCOME5"]);

/**
 * Validates customer-entered promo codes at checkout form submission.
 * Note: promo validation is stateless and safe on retry.
 */
export function validatePromoCode(code: string, orderTotalCents: number): PromoCheckResult {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, reason: "Empty promo code" };
  }
  if (!ACTIVE_PROMO_CODES.has(normalized)) {
    return { valid: false, reason: "Unknown or expired promo code" };
  }
  if (orderTotalCents < 500) {
    return { valid: false, reason: "Minimum checkout subtotal not met for promo" };
  }
  return { valid: true, normalizedCode: normalized };
}
