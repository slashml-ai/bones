# Implementation Tasks: `bones-core`

- [x] 1. Define `DomainManifest`, `AgentRoleSpec`, `SandboxTestReport`, `TelemetryEvent`, and dual-agent run result types in `packages/bones-core/src/types.ts`.
- [x] 2. Implement real measured latency, token, and redaction-span collector in `packages/bones-core/src/telemetry.ts`.
- [x] 3. Implement `@slashml/memory` wrapper (`BonesMemoryService`) with per-agent `X-SlashML-Agent-Id` RBAC, behavioral code search (`filters: { kind: "code_symbol" }`), inline `redact`, `UserPromptSubmit` + `PreToolUse` `intervene`, reversible `forget` + `undo`, and irreversible GDPR `purge` in `packages/bones-core/src/memory.ts`.
- [x] 4. Implement honest local `node:sqlite` FTS5 single-machine baseline in `packages/bones-core/src/sqlite-baseline.ts`.
- [x] 5. Implement `SandboxWorkspace` and real executable TypeScript sandbox CI harness (`runNecromancerSandboxTests`) in `packages/bones-core/src/sandbox-runner.ts`.
- [x] 6. Implement 4-role, 5-stage autonomous dual-agent SSE orchestrator + Interactive Crew Sandbox in `packages/bones-core/src/llm-agent.ts`.
- [x] 7. Implement shared dual-theme live workbench UI (5-Stage Pipeline Stepper, Real Sandbox CI & Unified Diffs, 3-Account Strip, Inline Redaction Proof, GDPR Receipt Download, Live `/ ml` Telemetry HUD) in `packages/bones-core/src/hud-html.ts`.
- [x] 8. Implement shared HTTP/SSE server (`createBonesServer`) in `packages/bones-core/src/app-server.ts` with 4-line app entrypoints.
- [x] 9. Verify automated suite (`npm run typecheck && npm test`, 10/10 passing including real sandbox compile/execute pass/fail separation) and live end-to-end SSE runs on both apps against `https://api.slashml.ai`.
- [ ] 10. Deploy public live HTTPS demo URLs for both apps and record the <3-minute Kiroween demo video.
