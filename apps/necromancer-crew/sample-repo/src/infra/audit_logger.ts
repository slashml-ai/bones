export interface AuditEvent {
  eventType: string;
  timestamp: string;
  payload: Record<string, unknown>;
}

const sink: AuditEvent[] = [];

export async function emitAuditEvent(eventType: string, payload: Record<string, unknown>): Promise<void> {
  sink.push({ eventType, timestamp: new Date().toISOString(), payload });
}

export function readRecentAuditEvents(limit = 20): AuditEvent[] {
  return sink.slice(-limit);
}
