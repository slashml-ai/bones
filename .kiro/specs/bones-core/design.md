# Design: `bones-core` Domain-Agnostic Governance Core

## Module Boundaries (`packages/bones-core/src/` - Zero Domain Leakage)
- `types.ts`: Shared interfaces (`DomainManifest`, `DomainUiConfig`, `DomainMissionRunner`, `AgentRoleSpec`, `AgentToolTrace`, `SandboxTestReport`, `TelemetryEvent`, `AgentRunResult`).
- `telemetry.ts`: Rolling ring buffer recording real measured per-call latency, HTTP status codes, redacted span totals, and token metrics.
- `rate-limit.ts`: Zero-dependency `SlidingWindowRateLimiter` + `extractClientIp` protecting public hosted demo keys (`HTTP 429` + `Retry-After`).
- `memory.ts`: Instrumented wrapper over `SlashMLMemory` (`@slashml/memory`) supporting per-agent `configureAgent` RBAC registration, `addMemory`, `searchMemories`, `indexCodeSymbols`, `redactText`, `checkGuardrails` (`UserPromptSubmit`), `checkPreToolUse` (`PreToolUse`), `forgetTarget` (reversible `forget` & irreversible GDPR `purge`), and `undoForget`.
- `sqlite-baseline.ts`: Honest single-machine `node:sqlite` FTS5 baseline mirroring local workspace memory behavior for side-by-side comparison.
- `sandbox-runner.ts`: Generic isolated per-side `SandboxWorkspace` (temp repo clone, path-jailed `listFiles`/`grepSearch`/`readFile`/`writeFile`, unified line diffs, cleanup) and `transpileSandbox` (TypeScript compiler API with domain-supplied spy module overrides).
- `llm-agent.ts`: Generic OpenAI/Azure Responses API client (`callResponsesApi`), `SideAccumulator`, `runStageAgent` tool loop, `RepoWorkspace`, and `runLiveDualAgentRace` dispatcher delegating domain workflows cleanly to `manifest.missionRunner`.
- `crew-runner.ts`: Config-driven single-action REST handler for direct API probing.
- `hud-html.ts`: Generic dual-theme (`dark` / `light`) live workbench shell driven purely by `manifest.ui` and `basePath` (works standalone or behind the unified gateway).
- `app-server.ts`: Shared `createBonesRequestHandler`, `createBonesServer`, and `startBonesApp` with built-in IP rate limiting and REST/SSE routing.

## Clean Domain Isolation Under `apps/*/` (Tested Automatically)
`tests/bones.test.mjs` enforces the **Zero Domain Leakage Invariant**: scanning every `.ts` file under `packages/bones-core/src/` to guarantee zero app names, customer names, or domain filenames leak into the core library. Domain-specific workflows live strictly in their own apps:
- `apps/swarm-warroom/`: 10-agent concurrent warroom (`swarm-engine.ts`) + clickable Live Vault Inspector (`warroom-html.ts`) + rate-limited server (`server.ts`).
- `apps/necromancer-crew/`: `manifest.ts`, `fixtures.ts`, `mission.ts`, `sandbox-tests.ts` (4+2 real PgBouncer/idempotency/burst runtime tests), `sample-repo/`, and 4-line `server.ts`.
- `apps/grimoire-crew/`: `manifest.ts`, `fixtures.ts`, `mission.ts`, and 4-line `server.ts`.
- `apps/gateway/`: Unified single-port public production gateway mounting `/` (Legion Swarm), `/necromancer`, `/grimoire`, and `/healthz` with one shared IP rate limiter.
