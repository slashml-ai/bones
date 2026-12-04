export interface FraudFeatures {
  amountCents: number;
  velocityLastHour: number;
  countryMismatch: boolean;
}

export function evaluateRiskScore(f: FraudFeatures): { score: number; action: "allow" | "review" | "block" } {
  let score = 0;
  if (f.amountCents > 100_000) score += 35;
  if (f.velocityLastHour > 5) score += 40;
  if (f.countryMismatch) score += 25;
  const action = score >= 75 ? "block" : score >= 45 ? "review" : "allow";
  return { score, action };
}
