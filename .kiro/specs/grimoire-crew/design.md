# Design: `grimoire-crew`

## Crew Role Topology
- **`grimoire-support-triage` (`accessMode: "read_only"`, `redactPolicy: "enterprise_strict"`, `redactScope: "recall_only"`):**
  Answers account and SLA questions with strict read-time redaction so sensitive spans never leak into support agent prompts. Blocked from writing or erasing shared memory.
- **`grimoire-ops-admin` (`accessMode: "read_write"`, `redactPolicy: "gdpr"`, `redactScope: "memorize_and_recall"`):**
  Records verified contract updates, policy reversals, and executes surgical GDPR right-to-be-forgotten erasure (`forget_memory`).

## Divergent Domain Fixtures (`apps/grimoire-crew/src/fixtures.ts`)
- Multi-session enterprise account timeline (`Acme Corp` contract terms, deploy windows, SLA tiers, and a mid-stream policy reversal).
- Realistic support escalation fixture containing synthetic dummy credentials and PII for live `redact_memory` demonstration.
- Customer offboarding target string for live surgical `forget_memory` + verification query.
