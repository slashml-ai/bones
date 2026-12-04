export interface CheckoutSession {
  sessionId: string;
  customerId: string;
  promoCode?: string;
  expiresAtMs: number;
}

const sessions = new Map<string, CheckoutSession>();

export function saveCheckoutSession(session: CheckoutSession): void {
  sessions.set(session.sessionId, session);
}

export function loadCheckoutSession(sessionId: string): CheckoutSession | null {
  const found = sessions.get(sessionId);
  if (!found || found.expiresAtMs < Date.now()) return null;
  return found;
}
