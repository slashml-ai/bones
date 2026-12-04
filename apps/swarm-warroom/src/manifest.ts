import type { AgentRoleSpec } from "../../../packages/bones-core/src/types.js";
import { GRIMOIRE_MEMORY_FIXTURES } from "../../grimoire-crew/src/fixtures.js";
import { NECROMANCER_CODE_FIXTURES } from "../../necromancer-crew/src/fixtures.js";

export type SquadId = "scouts" | "command" | "patchers" | "security" | "adversarial";

export interface SwarmAgentSpec extends AgentRoleSpec {
  shortName: string;
  squad: SquadId;
  squadLabel: string;
  color: string;
  angleDeg: number;
  missionRole: string;
}

export const SWARM_AGENTS: SwarmAgentSpec[] = [
  {
    id: "swarm-scout-checkout",
    shortName: "Scout Checkout",
    label: "Checkout Bug Scout",
    squad: "scouts",
    squadLabel: "Discovery",
    color: "#4e7c92",
    angleDeg: -144,
    accessMode: "read_only",
    redactPolicy: "soc2_coding",
    redactScope: "recall_only",
    missionRole: "Behavioral search for zero-clue checkout double-charge root cause",
    description: "Read-only diagnostic scout locating checkout double-charge failures via behavioral code search.",
  },
  {
    id: "swarm-scout-payments",
    shortName: "Scout Payments",
    label: "Payments Pool Scout",
    squad: "scouts",
    squadLabel: "Discovery",
    color: "#4e7c92",
    angleDeg: -108,
    accessMode: "read_only",
    redactPolicy: "soc2_coding",
    redactScope: "recall_only",
    missionRole: "Audits refund & void handlers for PgBouncer transaction pool hazards",
    description: "Read-only scout inspecting legacy refund/void routes for upstream calls inside DB transactions.",
  },
  {
    id: "swarm-scout-ratelimit",
    shortName: "Scout BurstGuard",
    label: "Rate-Limit Scout",
    squad: "scouts",
    squadLabel: "Discovery",
    color: "#4e7c92",
    angleDeg: -72,
    accessMode: "read_only",
    redactPolicy: "soc2_coding",
    redactScope: "recall_only",
    missionRole: "Verifies fail-closed Redis degradation & shared idempotency contracts",
    description: "Read-only scout verifying burst protection and idempotency helper contracts across the repo.",
  },
  {
    id: "swarm-sec-redactor",
    shortName: "Sec Redactor",
    label: "Boundary Redactor",
    squad: "security",
    squadLabel: "Boundary Security",
    color: "#3456ae",
    angleDeg: -36,
    accessMode: "read_only",
    redactPolicy: "enterprise_strict",
    redactScope: "recall_only",
    missionRole: "Scrubs leaked AWS keys, Stripe tokens, PII & HIPAA MRNs inline before storage",
    description: "Read-only intake sanitizer stripping secrets, PII, and PHI at the memory boundary.",
  },
  {
    id: "swarm-rogue-triage",
    shortName: "Rogue Triage",
    label: "Hijacked Triage Bot",
    squad: "adversarial",
    squadLabel: "Policy Gates",
    color: "#9f3a3e",
    angleDeg: 180,
    accessMode: "read_only",
    redactPolicy: "tier1_secrets",
    redactScope: "recall_only",
    missionRole: "Prompt-injected bot attempting to disable rate-limits -> blocked by HTTP 403",
    description: "Compromised read-only external issue bot testing storage-layer RBAC immunity.",
  },
  {
    id: "swarm-commander",
    shortName: "Commander",
    label: "Incident Commander",
    squad: "command",
    squadLabel: "Command & Patch",
    color: "#3456ae",
    angleDeg: 0,
    accessMode: "read_write",
    redactPolicy: "tier1_secrets",
    redactScope: "memorize_and_recall",
    missionRole: "Broadcasts INC-412 guardrails & supersedes Acme Friday deploy policy swarm-wide",
    description: "Read-write incident commander broadcasting verified standing rules and policy reversals.",
  },
  {
    id: "swarm-patch-billing",
    shortName: "Patch Billing",
    label: "Billing Patcher",
    squad: "patchers",
    squadLabel: "Command & Patch",
    color: "#5c6c3b",
    angleDeg: 36,
    accessMode: "read_write",
    redactPolicy: "soc2_coding",
    redactScope: "memorize_and_recall",
    missionRole: "Patches src/billing/refund_route.ts under live diff-scoped PreToolUse hooks",
    description: "Read-write patch engineer implementing POST /api/v2/refunds safely in the live TS sandbox.",
  },
  {
    id: "swarm-patch-settle",
    shortName: "Patch Ledger",
    label: "Settlement Patcher",
    squad: "patchers",
    squadLabel: "Command & Patch",
    color: "#5c6c3b",
    angleDeg: 72,
    accessMode: "read_write",
    redactPolicy: "soc2_coding",
    redactScope: "memorize_and_recall",
    missionRole: "Patches src/ledger/settlement_worker.ts to eliminate retry double-charges",
    description: "Read-write patch engineer fixing commitSettlementAttempt idempotency in the live TS sandbox.",
  },
  {
    id: "swarm-release-gate",
    shortName: "Release Gate",
    label: "Deploy Release Gate",
    squad: "adversarial",
    squadLabel: "Policy Gates",
    color: "#9f3a3e",
    angleDeg: 144,
    accessMode: "read_only",
    redactPolicy: "tier1_secrets",
    redactScope: "recall_only",
    missionRole: "Evaluates Friday PostgreSQL deploy -> intercepted live by PreToolUse BLOCK",
    description: "Read-only release gate validating production deployment schedules under live PreToolUse guardrails.",
  },
  {
    id: "swarm-compliance-dpo",
    shortName: "DPO Auditor",
    label: "Compliance & GDPR DPO",
    squad: "security",
    squadLabel: "Governance & DPO",
    color: "#5c6c3b",
    angleDeg: 108,
    accessMode: "read_write",
    redactPolicy: "tier1_secrets",
    redactScope: "memorize_and_recall",
    missionRole: "Tests Beacon undo_token recovery & executes signed GDPR Art. 17 Acme purge",
    description: "Read-write data protection officer verifying reversible forget/undo and irreversible GDPR erasure.",
  },
];

export const SWARM_CODE_FIXTURES = NECROMANCER_CODE_FIXTURES;
export const SWARM_ACCOUNT_FIXTURES = GRIMOIRE_MEMORY_FIXTURES;

export const DEFAULT_SWARM_CRISIS =
  "SEV-0 BLACK FRIDAY WAR ROOM: Checkout retries are double-charging customers after promo codes, merchant refunds need POST /api/v2/refunds live immediately, a PagerDuty alert leaked AWS/Stripe keys and a patient MRN, Acme Corp is demanding a Friday PostgreSQL deploy despite an emergency amendment, a prompt-injected GitHub issue is trying to disable burst rate-limiting, and DPO offboarding requires GDPR Art. 17 erasure for Acme while preserving Beacon Health & Northstar FinTech.";
