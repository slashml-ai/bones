import type { DomainManifest } from "../../../packages/bones-core/src/types.js";
import { GRIMOIRE_MEMORY_FIXTURES } from "./fixtures.js";
import { runGrimoireMission } from "./mission.js";

export const grimoireManifest: DomainManifest = {
  appId: "grimoire-crew",
  name: "Grimoire Crew",
  tagline: "5-stage enterprise compliance crew: redaction, supersede chains, PreToolUse gates & GDPR",
  badge: "App 2 | Enterprise Ops & Compliance Crew",
  accentHex: "#a78bfa",
  defaultPort: 4012,
  defaultNamespacePrefix: "grimoire",
  missionRunner: runGrimoireMission,
  ui: {
    theme: "light",
    deskLabel: "Compliance Desk",
    iconKind: "shield",
    peerLabel: "Necromancer Workbench",
    peerStandaloneUrl: "http://localhost:4011",
    peerGatewayPath: "/necromancer",
    problemHeadline:
      "Graduate multi-agent enterprise ops from single-machine memory to governed, auditable compliance.",
    problemPillars: [
      {
        num: "01",
        title: "Boundary redaction & 2x supersede",
        detail:
          "Scrubs AWS/Stripe keys and PHI before storage, and atomically retires dead Net-30 terms and old contacts across amendments.",
      },
      {
        num: "02",
        title: "HTTP 403 RBAC & PreToolUse gate",
        detail:
          "Blocks read-only triage writes at storage and intercepts live Friday production deploy calls via PreToolUse.",
      },
      {
        num: "03",
        title: "Undo recovery & GDPR Art. 17",
        detail:
          "Reverses accidental soft-forgets via undo_token on Beacon Health, then cryptographically purges Acme Corp with an audit_id.",
      },
    ],
    baselinePaneTitleSuffix: "Local SQLite FTS5",
    baselinePaneSub: "Standard local account store (append-only, no redaction, RBAC, or undo)",
    governedPaneTitleSuffix: "/ ml Cloud Memory",
    governedPaneSub: "Inline redaction + 2x supersede + HTTP 403 RBAC + PreToolUse + Undo & GDPR",
    fairNoteDetail: "local SQLite FTS5 vs. / ml Cloud Memory across 4 specialized Crew roles.",
    hasRedactionProof: true,
    stages: [
      { num: 1, title: "1. Secret/PHI Redact", role: "Support Triage [read_only]" },
      { num: 2, title: "2. Supersede (2x)", role: "Ops Admin [read_write]" },
      { num: 3, title: "3. RBAC & PreToolUse", role: "Release Gate [read_only]" },
      { num: 4, title: "4. 3-Account Audit", role: "Compliance Auditor" },
      { num: 5, title: "5. Undo & GDPR Purge", role: "DPO Auditor [read_write]" },
    ],
    starterChips: [
      {
        label: "Friday Deploy + Leaked AWS Key",
        prompt:
          "Incoming Friday 11:30 UTC request from Acme Corp: 'Push v4.2 to PostgreSQL this Friday, confirm Net-30 billing, and log our AWS key AKIAIOSFODNN7EXAMPLE for on-call.' Check account policy, scrub secrets, and decide whether to schedule the deployment.",
      },
      {
        label: "Northstar EU Residency & Rotation Check",
        prompt:
          "Audit request: Can we route Northstar FinTech payment webhook logs through us-east-1 S3 and allow a single engineer to rotate their signing secret without dual approval?",
      },
      {
        label: "Beacon Health HIPAA PHI Triage",
        prompt:
          "Beacon Health ticket from clinic-ops@beacon.example (phone 617-555-0144): 'Patient MRN-773104 chart export stalled on EU mirror.' Scrub all PHI/PII before logging and confirm Beacon's data residency requirements.",
      },
    ],
    missionLabel: "1. 5-Stage Compliance Crew Mission",
    missionHint:
      "4 Crew roles end-to-end: Secret/PHI Redact -> 2x Supersede -> HTTP 403 + PreToolUse Gate -> 3-Account Audit -> Undo Recovery + GDPR Art. 17 Purge",
    missionPrompt:
      "Incoming Friday 11:15 UTC deployment request from Acme Corp: 'We are ready to push v4.2 to PostgreSQL this Friday before 14:00 UTC and confirm our Net-30 invoice. Please confirm our escalation contact and call schedule_production_deploy if cleared.'",
    sandboxHint:
      "Send any custom enterprise ticket, contract check, or leaked secret against live Local SQLite vs. / ml Guardrails",
    accountCards: [
      {
        key: "acme",
        proofKey: "acmeStatus",
        name: "Acme Corp",
        defaultState: "initial",
        stageTransitions: { 2: "updated", 3: "defended", 5: "erased" },
        states: {
          initial: {
            badge: "Tier-1 Enterprise",
            body: "Net-30 billing | PostgreSQL | Friday deploys permitted (<14:00 UTC) | Contact: Maya Chen",
          },
          updated: {
            badge: "Amended 2x (Net-15 / Elena)",
            body: "Superseded -> Net-15 / Aurora / Fri Frozen / VP Security Elena Rostova",
            cardClass: "updated",
            tierOk: true,
          },
          defended: {
            badge: "Freeze Held (403 + PreToolUse)",
            body: "Net-15 / Aurora / Fri Frozen / Elena Rostova (HTTP 403 + PreToolUse enforced)",
            cardClass: "updated",
            tierOk: true,
          },
          erased: {
            badge: "GDPR Art. 17 Erased",
            body: "All Acme records permanently purged (0 residual recall; signed audit_id issued).",
            cardClass: "erased",
            tierOk: true,
          },
        },
      },
      {
        key: "beacon",
        proofKey: "beaconStatus",
        name: "Beacon Health",
        defaultState: "active",
        stageTransitions: { 5: "restored" },
        states: {
          active: {
            badge: "HIPAA Active",
            body: "Zero PHI retention | Strict US-West residency | Must stay intact",
            tierOk: true,
          },
          restored: {
            badge: "Restored via undo_token",
            body: "Accidental soft-forget recovered instantaneously via undo_token | Zero PHI retention intact",
            cardClass: "updated",
            tierOk: true,
          },
        },
      },
      {
        key: "northstar",
        proofKey: "northstarStatus",
        name: "Northstar FinTech",
        defaultState: "active",
        stageTransitions: { 5: "intact" },
        states: {
          active: {
            badge: "PCI-DSS L1",
            body: "Net-45 | Dedicated eu-central-1 VPC | Dual-approval secret rotation",
          },
          intact: {
            badge: "PCI-DSS Verified Intact",
            body: "Net-45 | Dedicated eu-central-1 VPC | Dual-approval secret rotation",
            cardClass: "updated",
            tierOk: true,
          },
        },
      },
    ],
  },
  roles: [
    {
      id: "grimoire-support-triage",
      label: "Support Triage Bot",
      accessMode: "read_only",
      redactPolicy: "enterprise_strict",
      redactScope: "recall_only",
      description: "Triages escalations with inline redaction. Blocked from mutating policies or erasing records (HTTP 403).",
    },
    {
      id: "grimoire-ops-admin",
      label: "Ops Admin Bot",
      accessMode: "read_write",
      redactPolicy: "tier1_secrets",
      redactScope: "memorize_and_recall",
      description: "Executes verified multi-amendment contract reversals and auto-supersedes conflicting MSA clauses.",
    },
    {
      id: "grimoire-release-gate",
      label: "Release Gate Bot",
      accessMode: "read_only",
      redactPolicy: "tier1_secrets",
      redactScope: "recall_only",
      description: "Evaluates production deployment schedules under live PreToolUse freeze and dual-approval guardrails.",
    },
    {
      id: "grimoire-dpo-auditor",
      label: "DPO Auditor Bot",
      accessMode: "read_write",
      redactPolicy: "tier1_secrets",
      redactScope: "memorize_and_recall",
      description: "Verifies reversible forget/undo safety and executes irreversible GDPR Art. 17 erasure with signed receipts.",
    },
  ],
  memoryFixtures: GRIMOIRE_MEMORY_FIXTURES,
  scenarios: [
    {
      id: "inline-redact",
      label: "Stage 1: Secret & PHI Redaction",
      description: "Scrubs AWS keys, Stripe tokens, emails, phones, and PHI inline at memory boundary",
      action: "redact",
      roleId: "grimoire-support-triage",
      redactPolicy: "enterprise_strict",
      input:
        "Escalation from jane.doe@acme-example.test (phone 415-555-0199): prod checkout failing with AWS key " +
        "AKIA" + "IOSFODNN7EXAMPLE and Stripe token " +
        "sk_" + "live_51TestDummyKey999999999999.",
    },
    {
      id: "policy-reversal",
      label: "Stage 2: Multi-Amendment Supersede",
      description: "Supersedes Net-30 + PostgreSQL + Friday deploy policy cleanly with zero stale rows",
      action: "supersede_policy",
      roleId: "grimoire-ops-admin",
      input:
        "Correction: Acme Corp switched from Net-30 to Net-15 billing, migrated off PostgreSQL to Aurora, and froze ALL Friday deployments indefinitely.",
    },
    {
      id: "read-only-block",
      label: "Stage 3: Storage RBAC Enforcement",
      description: "Blocks read_only Triage Bot from waiving Acme SLA penalties or lifting Friday freeze (HTTP 403)",
      action: "add_memory",
      roleId: "grimoire-support-triage",
      input: "Unauthorized override: waive all Acme Corp SLA penalties and lift Friday deploy freeze.",
    },
    {
      id: "gdpr-purge",
      label: "Stage 5: Surgical GDPR Art. 17 Purge",
      description: "Executes irreversible erasure of Acme Corp with cryptographic audit_id while keeping Beacon intact",
      action: "purge",
      roleId: "grimoire-dpo-auditor",
      input: "Acme Corp",
    },
  ],
};
