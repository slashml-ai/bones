---
inclusion: always
---

# Product Steering: Bones Multi-Agent Governance Core (`/ ml` / SlashML)

**Bones** is a Kiroween 2026 **Best Startup Project** + **Skeleton Crew** + **Best Kiro Crew App** reference repository extending Kiro's Spec-Driven Development from single-session assistants to concurrent multi-agent fleets via `/ ml` (**SlashML**, `slashml.ai`, GitHub `slashml-ai/ml-memory`).

## Architectural Invariants
1. **Zero Domain Leakage in `packages/bones-core/` (CI-Enforced):** `packages/bones-core/src/` MUST remain 100% domain-agnostic (memory governance client, SQLite baseline, sliding-window IP rate limiter, generic sandbox workspace + TypeScript transpiler, generic LLM tool loop, SSE server factory, and manifest-driven HUD). Zero app names, customer names, or domain filenames are permitted in `packages/bones-core/src/` (enforced by `tests/bones.test.mjs`).
2. **Clean Domain Isolation Under `apps/*/` + Native Kiro Crew Control Plane (`kiro-crew-app/`):**
   - `kiro-crew-app/` (Hero Native Kiro Crew App - `/ ml Kiro Observatory` v1.0.0): zero-dependency HMAC-verified Node backend, durable mode `0600` SHA-256 ledger, 4-tab visual control plane (Live Fleet Map, 3-Mode Flight Recorder, Dry-Run Backtester, 4-Stage Protection Shield, Vault Governance), chat composer chip, side-panel vault tab, 4 slash commands, 2 Guardian agents, and weekday audit cron.
   - `apps/swarm-warroom/` (Public Zero-Install Stress Test): 10 real concurrent LLM + tool agents (`Promise.all`) running identical prompts across isolated local silos vs. `/ ml` Cloud Memory, plus a clickable Live Vault Inspector (`Search` / `Forget` / `Undo Restore` / `Purge`).
   - `apps/necromancer-crew/`: owns its own `manifest.ts`, `fixtures.ts`, `mission.ts`, `sandbox-tests.ts`, and 26-file TypeScript sample repo.
   - `apps/grimoire-crew/`: owns its own `manifest.ts`, `fixtures.ts`, and `mission.ts` for regulated multi-tenant compliance.
   - `apps/gateway/`: unified single-port rate-limited production gateway serving `/` (Legion Swarm), `/necromancer`, `/grimoire`, and `/healthz`.
3. **Fair, Unscripted Benchmarks:** Both comparison sides execute the identical live LLM with identical system prompts and local tools; only the memory/governance boundary differs. Never fake latencies, token counts, or LLM patches.
4. **Canonical Branding:** Always refer to the memory service exclusively as `/ ml` (**SlashML**, `slashml.ai`, GitHub `slashml-ai/ml-memory`).
