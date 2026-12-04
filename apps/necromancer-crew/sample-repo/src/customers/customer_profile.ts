export interface CustomerProfile {
  customerId: string;
  accountRef: string;
  tier: "starter" | "growth" | "enterprise";
  billingEmail: string;
}

const PROFILES = new Map<string, CustomerProfile>();

export function getCustomerProfile(customerId: string): CustomerProfile | undefined {
  return PROFILES.get(customerId);
}

export function upsertCustomerProfile(profile: CustomerProfile): void {
  PROFILES.set(profile.customerId, profile);
}
