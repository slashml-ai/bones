/** Distributes invoice-level percentage discounts in integer minor units without floating-point drift. */
export function splitProRataAllocation(lineCents: number[], totalDiscountCents: number): number[] {
  const subtotal = lineCents.reduce((a, b) => a + b, 0);
  if (subtotal === 0) return lineCents.map(() => 0);
  const raw = lineCents.map((c) => Math.floor((c * totalDiscountCents) / subtotal));
  const remainder = totalDiscountCents - raw.reduce((a, b) => a + b, 0);
  if (remainder > 0 && raw.length > 0) {
    let maxIdx = 0;
    for (let i = 1; i < lineCents.length; i++) {
      if (lineCents[i] > lineCents[maxIdx]) maxIdx = i;
    }
    raw[maxIdx] += remainder;
  }
  return raw;
}
