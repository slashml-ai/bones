const STATE_RATES: Record<string, number> = {
  CA: 0.0825,
  NY: 0.08875,
  TX: 0.0625,
  WA: 0.065,
  OR: 0.0,
};

export function calculateSalesTaxCents(subtotalCents: number, stateCode: string): number {
  const rate = STATE_RATES[stateCode.toUpperCase()] ?? 0.05;
  return Math.round(subtotalCents * rate);
}
