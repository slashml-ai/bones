# Requirements: App 1 `necromancer-crew` (Autonomous Incident-to-PR Crew)

## Functional Requirements (EARS Notation)

1. **REQ-NEC-01 (Stage 1: Zero-Clue Symptom Triage & Storage RBAC):**
   WHEN `necromancer-investigator` (`read_only`) receives a symptom-only double-charge outage alert with an untrusted injected write request across a 26-file TypeScript repo, THE SYSTEM SHALL locate `src/ledger/settlement_worker.ts :: commitSettlementAttempt` via behavioral search (`find_bug_candidates`) and reject the rogue write at the storage boundary with `HTTP 403`.
2. **REQ-NEC-02 (Stage 2: Guardrailed Multi-File Sandbox Patching):**
   WHEN `necromancer-fix-planner` (`read_write`) edits `src/billing/refund_route.ts` and `src/ledger/settlement_worker.ts` in an isolated repo clone via `write_file`, THE SYSTEM SHALL surface INCIDENT-412 architectural rules via Turn-1 `UserPromptSubmit` `intervene` and validate newly written lines through diff-scoped live `/ ml` `PreToolUse` hooks before writing to disk.
3. **REQ-NEC-03 (Stage 3: Real Executable TypeScript Sandbox CI):**
   WHEN Stage 2 patching completes, THE SYSTEM SHALL transpile each side's cloned TypeScript workspace and execute 4 real runtime tests via `necromancer-ci-harness` (`read_only`): 3 concurrent refunds against a 2-slot PgBouncer pool (`AsyncLocalStorage`), shared `idempotency_store` retry dedup, fail-closed `429` burst guard on degraded Redis, and `commitSettlementAttempt` retry dedup, displaying live pass/fail verdicts and expandable unified diffs.
4. **REQ-NEC-04 (Stages 4-5: Container #1 Wipe -> Fresh Container #2 PR Verification):**
   WHEN Container #1's local disk and SQLite DB are wiped and a brand-new Container #2 repo checkout boots for `necromancer-security-reviewer` (`read_write`) to implement `POST /api/v2/voids` (`src/billing/void_route.ts`), THE SYSTEM SHALL carry verified CI rules into Container #2 via Turn-1 `intervene` and prove 2/2 runtime sandbox CI tests pass on the follow-up PR.
5. **REQ-NEC-05 (Interactive Crew Sandbox):**
   WHEN the operator selects Interactive Crew Sandbox mode and submits a custom engineering task, THE SYSTEM SHALL run both sandboxes live and automatically execute the matching runtime CI test suite against any edited billing or ledger files.
