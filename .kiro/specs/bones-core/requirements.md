# Requirements: `bones-core` Governance Core (`/ ml` + Kiro Crew)

## Functional Requirements (EARS Notation)

1. **REQ-CORE-01 (Zero Domain Leakage Core):**
   WHEN any domain application builds on `packages/bones-core/`, THE SYSTEM SHALL keep `packages/bones-core/src/` 100% domain-agnostic (zero hardcoded app names, customer names, or domain source filenames, enforced by automated CI tests) while accepting domain-specific `DomainUiConfig` and `missionRunner` hooks via `DomainManifest`.
2. **REQ-CORE-02 (Shared Cloud Memory & Guardrail Hooks):**
   WHEN an agent role invokes `add`, `search`, `indexCodeSymbols`, `redact`, `intervene` (`UserPromptSubmit` or diff-scoped `PreToolUse`), `forget`, `undo`, or `purge`, THE SYSTEM SHALL call the `/ ml` (**SlashML**, `https://api.slashml.ai`) API via `@slashml/memory` using the caller's configured `SLASHML_API_KEY` and isolated run namespace.
3. **REQ-CORE-03 (Per-Agent Storage-Layer Least Privilege):**
   WHEN a Crew or Swarm initializes or executes a role, THE SYSTEM SHALL register each role's `accessMode` (`read_only` or `read_write`) and `redactPolicy` via `configureAgent`, forward `callerAgentId` (`X-SlashML-Agent-Id`) on every request, and surface `HTTP 403` write denials transparently in live traces and telemetry.
4. **REQ-CORE-04 (Fair Side-by-Side Execution & Generic Sandbox Transpilation):**
   WHEN an operator runs a benchmark comparing isolated local storage (`node:sqlite` FTS5) against `/ ml` Cloud Memory, THE SYSTEM SHALL provide symmetric system prompts, shared local filesystem/sandbox tools, and a generic `SandboxWorkspace` + `transpileSandbox` runtime so domains supply their own objective runtime test harnesses.
5. **REQ-CORE-05 (Real Measured Telemetry & Public Sandbox Rate Limiting):**
   WHEN any `/ ml` operation completes or fails, THE SYSTEM SHALL record real measured latency (ms), HTTP status, redacted span count, and token metrics with zero mocked numbers; when hosted publicly with a server sandbox key, THE SYSTEM SHALL enforce sliding-window per-IP rate limiting (`HTTP 429` + `Retry-After`) while allowing unlimited runs with a user-supplied `X-SlashML-Api-Key`.
