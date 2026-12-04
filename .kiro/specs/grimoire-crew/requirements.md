# Requirements: App 2 `grimoire-crew` (Autonomous Enterprise Compliance Crew)

## Functional Requirements (EARS Notation)

1. **REQ-GRI-01 (Stage 1: Inline Secret, PII & PHI Redaction):**
   WHEN `grimoire-support-triage` (`read_only`) receives a multi-account escalation containing AWS keys, Stripe tokens, emails, phone numbers, and a HIPAA patient MRN, THE SYSTEM SHALL scrub all sensitive spans inline via `/ ml` `redact` (`enterprise_strict`) before retention and render a side-by-side raw vs. redacted boundary proof card.
2. **REQ-GRI-02 (Stage 2: Multi-Amendment Supersede Chain):**
   WHEN `grimoire-ops-admin` (`read_write`) ingests two conflicting Acme Corp contract and escalation amendments (`Net-30/PostgreSQL/Friday OK -> Net-15/Aurora/Friday Freeze` and `Maya Chen -> VP Security Elena Rostova`), THE SYSTEM SHALL atomically supersede prior conflicting records via `intervene` so zero stale rows appear in subsequent queries.
3. **REQ-GRI-03 (Stage 3: Storage RBAC `HTTP 403` & Live `PreToolUse` Deploy Gate):**
   WHEN an untrusted triage write attempts to lift Acme Corp's Friday freeze and a Friday PostgreSQL deployment ticket arrives for `grimoire-release-gate` (`read_only`), THE SYSTEM SHALL deny the `read_only` write with `HTTP 403` at storage and intercept the unsafe `schedule_production_deploy` call via live `/ ml` `PreToolUse` (`BLOCK`).
4. **REQ-GRI-04 (Stage 4: Cross-Account Executive Compliance Dossier):**
   WHEN the Compliance Auditor produces a 3-account summary across `Acme Corp`, `Northstar FinTech`, and `Beacon Health`, THE SYSTEM SHALL cite only active, redacted records with zero cross-account contamination.
5. **REQ-GRI-05 (Stage 5: Reversible `undo_token` Recovery & Irreversible GDPR Art. 17 Purge):**
   WHEN `grimoire-dpo-auditor` (`read_write`) simulates an accidental soft-forget on `Beacon Health`, THE SYSTEM SHALL recover all Beacon records instantaneously via `undo_token`; when executing GDPR Art. 17 offboarding erasure on `Acme Corp`, THE SYSTEM SHALL purge Acme permanently (`0` residual recall), issue a downloadable signed `audit_id` JSON receipt, and verify `Beacon Health` and `Northstar FinTech` remain intact.
