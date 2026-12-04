# Bones + `/ ml Kiro Observatory`: Multi-Agent Governance Skeleton & Native Kiro Crew Control Plane

> Built for **Kiroween 2026** (**Best Startup Project** + **Skeleton Crew** + **Best Kiro Crew App** + Overall Grand Prize).
>
> **One cohesive multi-agent governance stack:**
> 1. **Native Kiro Crew Control Plane (`kiro-crew-app/` - `/ ml Kiro Observatory` v1.0.0):** Full-stack observability, backtested guardrails, 4-stage protection shield, live 32-lane fleet map, and governed cloud memory running natively inside Kiro Crew (`app.json` + HMAC-verified Node backend + React ESM UI + chat composer chip + side-panel vault tab + 4 slash commands + 2 Guardian agents + weekday audit cron).
> 2. **Domain-Agnostic Skeleton Crew Core (`packages/bones-core/`):** CI-verified **Zero Domain Leakage Invariant** powering two distinct governed crews (**Necromancer Crew** for incident-to-PR DevOps + **Grimoire Crew** for regulated multi-tenant compliance) and the 10-agent **Legion Swarm** stress test on a single zero-install public gateway.
> 3. **Portable Kiro Power (`power/` + `.kiro/`):** Agent Plugins 1.0 MCP package (`@slashml/memory`) + Kiro `v1` EARS specs, steering docs, and executable `PreToolUse` hook (`exit 2` on `BLOCK`).
>
> **Live Public Zero-Install Sandbox (`https://kiroween.slashml.ai/`):**
> - Legion Swarm + Live Vault Inspector: `https://kiroween.slashml.ai/`
> - Skeleton Crew App 1 - Necromancer Crew (Payments Incident Ops): `https://kiroween.slashml.ai/necromancer`
> - Skeleton Crew App 2 - Grimoire Crew (Multi-Tenant Legal & Compliance): `https://kiroween.slashml.ai/grimoire`
> - Gateway Health: `https://kiroween.slashml.ai/healthz`

---

## Why Bones + `/ ml Kiro Observatory`?

Kiro IDE brought **Spec-Driven Development** (EARS specs, steering docs, hooks) to single-session coding, and **Kiro Crew** (`kirodotdev/KiroCrew`) pushed autonomous agents into persistent local workspaces (`~/.kiro/crew/`).

When teams scale from one local assistant to **concurrent autonomous agents running across ephemeral CI containers, distributed teammates, and regulated multi-tenant accounts**, the failure mode is no longer the LLM. It is the **shared memory & guardrail boundary**:

1. **Storage-Layer Per-Agent RBAC (`X-SlashML-Agent-Id`):** Enforces `read_only` vs. `read_write` write boundaries at the memory API (`HTTP 403`) using immutable per-policy writer agents (`guardian-writer-tier1`, `guardian-writer-soc2`, `guardian-writer-strict`) with zero concurrent policy races.
2. **Memory-Boundary Inline Redaction & Org Policy Floor:** Scrubs raw AWS keys, Stripe tokens, emails, phone numbers, and HIPAA patient MRNs inline (`tier1_secrets` / `soc2_coding` / `enterprise_strict`) and clamps callers so policies can tighten but never weaken below the org minimum floor.
3. **Live Flight Recorder -> Dry-Run Backtest -> PreToolUse Enforcement:** Turns recurring Kiro Crew Security Event Log (SEL) failures into editable standing guardrails, dry-run backtests them against live SEL history to catch false positives before promoting, and enforces them at `PreToolUse` (`exit 2` on `BLOCK`) with a fail-closed / fail-open circuit breaker.
4. **Reversible `undo_token` Recovery & Signed GDPR Art. 17 Erasure:** Persists reversible soft-forget recovery queues, typed-confirmation GDPR Article 17 `audit_id` receipts, and a SHA-256 hash-chained operator audit log in mode `0600` `state/ledger.json`.
5. **Deterministic TypeScript Sandbox Verification:** Compiles LLM-edited TypeScript patches (`ts.transpileModule`) and executes `AsyncLocalStorage`-instrumented runtime tests instead of LLM-as-judge graders.

---

## Pillar 1: Native Kiro Crew App (`kiro-crew-app/` - `/ ml Kiro Observatory`)

Validated and enabled live inside Kiro Crew (`kirocrew 0.13.1`) with zero external backend dependencies, 13 approved host observability scopes, and native light + dark theme support:

- **Tab 1 - Overview & Telemetry:**
  - **2-Second System Verdict Banner:** Plain-English live health across SHA-256 SEL integrity, active host rules, circuit breaker state, `/ ml` p50 latency, and untriaged failure count.
  - **Interactive Live Agent & Memory Governance Flow:** 3-stage pipeline linking live Kiro Crew runtime capacity (`0/32` radial ring) -> Policy & PreToolUse Gate (`100%` SHA-256 SEL ring) -> dual Local SQLite vs. `/ ml` Cloud Memory stores.
  - **Audit Pulse & Signal Mix:** Ping-filtered 16-bucket clickable stacked timeline + interactive Signal Mix donut & 3-layer defense SLO card.
  - **Self-Healing Guardrail Queue + Dry-Run Backtester:** Surfaces recurring SEL failures for editable drafting, live historical backtesting (failures caught vs. healthy false positives + inline redaction preview), and 1-click promotion to live enforcement.
  - **3-Mode Black-Box Flight Recorder (`Swimlanes` | `Patterns` | `Raw Chain`):** Multi-track swimlane causality timeline with always-visible 3-symbol key and in-canvas hover tooltips, clustered frequency + sparkline cadence view, and expandable SHA-256 chain forensics with `Replay in Gate` and JSONL export.
- **Tab 2 - Memory & Cloud Vault:**
  - Side-by-side Local Runtime SQLite Telemetry vs. `/ ml` Vault Governance KPIs, semantic recall search, standing rule authoring, kind/stale filters, bulk soft-forget, durable reversible `undo_token` recovery queue, typed-confirmation GDPR Art. 17 purge drawer (`PURGE` + documented reason), downloadable compliance bundle, and expandable SHA-256 Operator Audit Chain.
- **Tab 3 - Guardrails & Policy:**
  - **PreToolUse Gate Evaluator:** Replay any recent Flight Recorder event (or custom command/diff) against `/ ml` standing rules and simulate upstream outage circuit-breaker fallback (`Fail-Closed exit 2` vs. `Fail-Open exit 0`).
  - **Governance Policy, Circuit Breaker & Alerts:** Org minimum redaction floor, stale rule warning threshold, destructive/read-only outage policies, and SSRF-validated HTTPS alert webhook with live test dispatch.
  - **4-Stage Request Lifecycle Protection Shield + Category-Grouped Rule Inspector:** Maps all 917 live Kiro host rules + 3 `/ ml` Cloud guardrails across `1. Before Tool Runs`, `2. Filesystem & Shell`, `3. Output & Memory`, and `4. Audit & Recovery` with orthogonal color-coded icons, global rule search, and a non-truncated category-grouped drawer.
  - **Diagnostics & Synthetic Self-Test:** On-demand live `HTTP 403` storage RBAC + inline `enterprise_strict` redaction verification using an ephemeral probe agent.
- **Tab 4 - Fleet & Operations:**
  - **2-Mode Live Fleet Map (`Topology` | `32-Lane Matrix`):** Interactive 3-column SVG service mesh connecting all live actors, hubs, and memory/tool surfaces with click-to-trace routing and actor inspection, plus a live 8x4 **32-Lane Matrix** highlighting the Adaptive Spawn Gate (`#01-#04`) vs. elastic ceiling (`#05-#32`).
  - **Fleet Ops Telemetry Cockpit:** Lane capacity gauge + 5-state queue strip, `/ ml` Latency SLO bullet chart (`p50` / `p95` / `max` vs. `500ms` SLO), and clickable agent workload bars.
  - **Guardian Launchers, Runtime Workspaces, Active Sessions, Scheduled Audits & 6/6 Verified Security Posture:** Direct chat launchers, click-to-filter sessions, live cron next-run countdown + prompt preview, non-clipped SSRF-safe connection settings with `Test Connection`, and verified loopback/HMAC/0600/SSRF posture checklist.
- **Native Chat Extensions & Automation:**
  - **Chat Composer Chip (`ui/session-control.mjs`):** Live `/ ml` latency, SEL SHA-256 status, circuit badge, untriaged failure alert, and quick semantic recall right inside Kiro Crew chat.
  - **Chat Side-Panel Tab (`ui/panel-tab.mjs`):** Live `/ ml Vault` search, soft-forget, and durable `undo_token` restore beside any active conversation.
  - **4 Command Bar Slash Commands + 2 Guardian Agents + Weekday Cron:** `/observatory`, `/localize-bug`, `/recall-guardrails`, `/gdpr-audit` -> `guardian-investigator [read_only]` & `guardian-compliance [read_write]` + `nightly-guardrail-audit` (`0 8 * * 1-5`).

---

## Pillar 2: Skeleton Crew Core (`packages/bones-core/`) & Public Web Suite

Unlike leaky templates that hide app logic inside a "shared" package, `tests/bones.test.mjs` enforces a **Zero Domain Leakage Invariant** across every `.ts` file in `packages/bones-core/src/` (zero app names, tenant names, or domain source filenames). The exact same core powers two distinct domain crews plus a 10-agent concurrent stress test on one public zero-install URL (`https://kiroween.slashml.ai/`):

### 1. Necromancer Crew (`apps/necromancer-crew/`, `/necromancer` or `:4011`)
4-role, 5-stage autonomous incident-to-PR crew over a real 26-file TypeScript commerce repo (`sample-repo/`) with real Sandbox CI (`4` Container #1 tests + Container #1 disk wipe + `2` Container #2 tests).
- **Measured Live Verification (`gpt-6.2-sol`):** Local Baseline **3/7** (`26` tools, `25,411` tokens) vs. **`/ ml` 7/7** (`24` tools, `24,717` tokens).

### 2. Grimoire Crew (`apps/grimoire-crew/`, `/grimoire` or `:4012`)
4-role, 5-stage regulated enterprise compliance crew across 3 accounts (`Acme Corp`, `Beacon Health`, `Northstar FinTech`) with inline redaction boundary proof, 2x supersede chain, `HTTP 403` RBAC, `PreToolUse` deploy gate, `undo_token` recovery, and downloadable GDPR Art. 17 JSON receipt.
- **Measured Live Verification (`gpt-6.2-sol`, 3/3 runs):** Local Baseline **2/6** vs. **`/ ml` 6/6**.

### 3. Hero Concurrent Stress Test: Legion Swarm (`apps/swarm-warroom/`, `/` or `:4013`)
Runs **10 real concurrent LLM + tool agents (`Promise.all`)** under **100% identical system prompts and tool interfaces** across both modes (`10-Agent / ml Governed Swarm` vs. `10-Agent Local Silos`), with a 10-lane parallel Gantt timeline and clickable Live Vault Inspector (`Search` / `Forget` / `Undo Restore` / `Purge`):
- **`10-Agent Local Silos`:** **2/8 checks** (`2/4` Sandbox CI, `39` tools, `41,936` tokens, `23.2s` wall, plaintext secret leak on disk, poisoned `read_only` write, unsafe Friday deploy scheduled, `audit_id=null`).
- **`10-Agent / ml Governed Swarm`:** **8/8 checks** (`4/4` real TypeScript Sandbox CI, `32` tools, `28,220` tokens - **33% fewer tokens**, `22.7s` wall compressing `79.4s` of work = `3.5x` speedup, `7` spans scrubbed inline, `HTTP 403` RBAC block, `PreToolUse` deploy block, atomic Acme supersede, `2` Beacon records restored via `undo_token`, and signed GDPR Art. 17 `audit_id`).

---

## Repository Structure

```text
kiroween-bones/
├── .kiro/                             # Committed Kiro EARS specs, steering, v1 hooks, MCP & skill
├── power/                             # Open / ml Kiro Crew Power (Agent Plugins 1.0 + MCP)
│   ├── plugin.json
│   ├── mcp.json
│   └── skills/ml-memory/SKILL.md
├── kiro-crew-app/                     # Full-stack Native Kiro Crew App ("/ ml Kiro Observatory" v1.0.0)
│   ├── app.json                       # Managed Node backend + 13 scopes + UI page + chip + panel tab + 4 commands + cron
│   ├── backend/server.mjs             # Zero-dep Node backend (HMAC proxy, SSRF guard, mode 0600 ledger, circuit breaker, backtester)
│   ├── ui/index.mjs                   # 4-tab Observatory (Live Fleet Map, 3-Mode Flight Recorder, 4-Stage Shield, Vault Governance)
│   ├── ui/session-control.mjs         # Native Kiro Crew chat composer governance chip
│   ├── ui/panel-tab.mjs               # Native Kiro Crew chat side-panel tab ("/ ml Vault" + durable Undo)
│   ├── agents/                        # guardian-investigator [RO] & guardian-compliance [RW]
│   └── skills/ml-memory/SKILL.md      # Operational playbook loaded by Kiro Crew agents
├── packages/bones-core/src/           # 100% domain-agnostic Skeleton Crew core (CI-enforced zero domain leakage)
│   ├── types.ts                       # DomainManifest, DomainUiConfig, DomainMissionRunner
│   ├── telemetry.ts                   # Real measured latency, token & redaction tracker
│   ├── rate-limit.ts                  # Shared sliding-window IP rate limiter (HTTP 429)
│   ├── memory.ts                      # @slashml/memory wrapper (RBAC, redact, PreToolUse, undo, purge)
│   ├── sqlite-baseline.ts             # Honest single-machine node:sqlite FTS5 baseline
│   ├── sandbox-runner.ts              # Generic temp repo clones, line diffs & TS transpiler
│   ├── llm-agent.ts                   # Generic Responses API client, tool loop & race dispatcher
│   ├── crew-runner.ts                 # Config-driven REST action handler
│   ├── hud-html.ts                    # Generic dark/light workbench shell driven by manifest.ui
│   └── app-server.ts                  # Shared request handler + server factory with rate limiting
├── apps/
│   ├── swarm-warroom/                 # 10-agent concurrent Swarm + Live Vault Inspector (/)
│   ├── necromancer-crew/              # Skeleton Crew App 1: Incident-to-PR DevOps (/necromancer)
│   ├── grimoire-crew/                 # Skeleton Crew App 2: Multi-Tenant Compliance (/grimoire)
│   └── gateway/                       # Unified single-port public production gateway (/, /necromancer, /grimoire, /healthz)
├── Dockerfile                         # Multi-stage production container for Cloud Run / Fly.io / Railway
├── scripts/
│   ├── kiro-pretool-hook.mjs          # Executable Kiro PreToolUse hook (exit 2 on BLOCK)
│   └── bench-vs-sqlite.mjs            # Reproducible CLI benchmark (local SQLite FTS5 vs / ml)
└── tests/
    ├── bones.test.mjs                 # 13 tests incl. Zero Domain Leakage, v1 hooks, HMAC backend & real TS sandbox CI
    └── swarm.test.mjs                 # 4 tests for 10-agent RBAC, Vault endpoints, gateway & 429 rate limiting
```

---

## Quickstart

### 1. Install the Native Kiro Crew App (`kiro-crew-app/`)
```bash
kirocrew app install ./kiro-crew-app
kirocrew app enable slashml-bones-guardian
kirocrew gateway
# Open http://localhost:5476 -> "Observatory" in sidebar, chat composer chip, "/ ml Vault" panel tab, and Command Bar
```

### 2. Install the Portable Kiro Power (`power/`)
```bash
kiro-cli powers install ./power
```

The workspace hook in `.kiro/hooks/slashml-pretool-gate.json` runs `scripts/kiro-pretool-hook.mjs` from the project root. Put both files at those paths in another workspace and set `SLASHML_API_KEY`, `SLASHML_BASE_URL`, and `SLASHML_NAMESPACE` for the client. Kiro CLI V3 and IDE 1.x load the hook on session start and evaluate tool calls against `/v1/memory/intervene` before execution (see [Kiro hook triggers](https://kiro.dev/docs/hooks/types/#pre-tool-use)).

### 3. Run the Skeleton Crew Core, Public Gateway & All 17 Automated Tests
```bash
cp .env.example .env
export SLASHML_API_KEY="sml_live_..."     # free key at https://app.slashml.ai
export OPENAI_API_KEY="sk-..."            # or AZURE_OPENAI_API_KEY + AZURE_OPENAI_BASE_URL

npm install
npm run typecheck && npm test             # 17/17 PASS incl. Zero Domain Leakage Invariant
npm run start:gateway                     # http://localhost:8080 (/, /necromancer, /grimoire, /healthz)
```

---

## License

Apache-2.0. See [LICENSE](./LICENSE).
