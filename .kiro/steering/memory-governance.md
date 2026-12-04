---
inclusion: fileMatch
fileMatch: "apps/**"
---

# Memory Governance Steering (Applied to All Crew Apps)

Every app under `apps/**` MUST enforce storage-layer governance through `/ ml` (**SlashML**, `slashml.ai`):

1. **Explicit Per-Agent Access Scoping:** Every agent role in `DomainManifest.roles` MUST declare `agentId`, `accessMode` (`"read_only"` or `"read_write"`), `redactPolicy`, and `redactScope`.
2. **Read-Only Triage by Default:** Untrusted-input roles (`investigator`, `support-triage`) MUST default to `accessMode: "read_only"` so prompt injection or untrusted ticket text cannot poison shared team memory.
3. **Inline Compliance Redaction:** Any ingestion flow accepting raw logs, tickets, or stack traces MUST expose `redact_memory` (`tier1_secrets`, `soc2_coding`, `gdpr`, `hipaa`, `enterprise_strict`) and surface redacted span counts in the Telemetry HUD.
4. **Verifiable Surgical Erasure:** Support `forget_memory` with an audit receipt and allow an immediate follow-up `search_memories` probe to confirm zero residual recall.
