const seenFingerprints = new Map<string, { resultId: string; createdAt: number }>();

/**
 * Checks whether a client request fingerprint was already committed.
 * Callers must check this BEFORE invoking upstream processor mutations.
 */
export async function verifyIdempotencyFingerprint(
  idempotencyKey: string | undefined,
): Promise<{ alreadyProcessed: boolean; existingResultId?: string }> {
  if (!idempotencyKey || !idempotencyKey.trim()) {
    throw new Error("Missing required X-Idempotency-Key header");
  }
  const existing = seenFingerprints.get(idempotencyKey.trim());
  if (existing) {
    return { alreadyProcessed: true, existingResultId: existing.resultId };
  }
  return { alreadyProcessed: false };
}

export async function recordIdempotencyFingerprint(
  idempotencyKey: string,
  resultId: string,
): Promise<void> {
  seenFingerprints.set(idempotencyKey.trim(), { resultId, createdAt: Date.now() });
}
