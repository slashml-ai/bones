export interface LoyaltyPointsSnapshot {
  customerId: string;
  availablePoints: number;
  tier: "standard" | "gold" | "platinum";
}

export function previewLoyaltyCreditCents(snapshot: LoyaltyPointsSnapshot, redeemPoints: number): number {
  const capped = Math.min(Math.max(0, redeemPoints), snapshot.availablePoints);
  return capped * 5;
}
