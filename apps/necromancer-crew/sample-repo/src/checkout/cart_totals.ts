export interface CartTotals {
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
}

export function computeCartTotals(lineItemsCents: number[], taxRate = 0.0825): CartTotals {
  const subtotalCents = lineItemsCents.reduce((sum, item) => sum + Math.max(0, Math.round(item)), 0);
  const taxCents = Math.round(subtotalCents * taxRate);
  return { subtotalCents, taxCents, totalCents: subtotalCents + taxCents };
}
