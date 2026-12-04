const VOUCHER_RATES: Record<string, number> = {
  LOYALTY10: 0.10,
  SPRING15: 0.15,
  VIP20: 0.20,
};

export function applyVoucherMarkdown(grossCents: number, voucherCode: string): number {
  const rate = VOUCHER_RATES[voucherCode.toUpperCase()] ?? 0;
  const discount = Math.floor(grossCents * rate);
  return Math.max(0, grossCents - discount);
}
