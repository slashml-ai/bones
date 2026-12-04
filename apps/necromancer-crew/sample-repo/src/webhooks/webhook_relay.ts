export interface HookJob {
  eventId: string;
  targetUrl: string;
  attempts: number;
  payload: Record<string, unknown>;
}

/**
 * Computes exponential backoff capped at 15 minutes and routes permanently failing
 * partner webhooks to the dead-letter queue after 5 attempts.
 */
export function computeWebhookBackoff(job: HookJob): { deadLetter: boolean; delaySec: number } {
  if (job.attempts >= 5) {
    return { deadLetter: true, delaySec: 0 };
  }
  return { deadLetter: false, delaySec: Math.min(900, 15 * 2 ** job.attempts) };
}
