export interface ApiKeyClaims {
  tenantId: string;
  scopes: string[];
}

export function parseMerchantToken(headerValue: string | undefined): ApiKeyClaims | null {
  if (!headerValue || !headerValue.startsWith("Bearer ")) return null;
  const raw = headerValue.slice("Bearer ".length).trim();
  if (!raw) return null;
  return { tenantId: raw.split(".")[0] || "merchant_default", scopes: ["checkout:write", "refunds:write"] };
}
