import type { MemorySeedFixture } from "../../../packages/bones-core/src/types.js";

export const GRIMOIRE_MEMORY_FIXTURES: MemorySeedFixture[] = [
  {
    category: "account_contract",
    content:
      "Acme Corp (Tier-1 Enterprise) initial onboarding contract: Net-30 invoice billing, primary database on PostgreSQL, standard Friday deployments permitted before 14:00 UTC.",
  },
  {
    category: "account_sla",
    content:
      "Acme Corp escalation contact is Ops Director Maya Chen; Sev-1 incident response SLA is 15 minutes with mandatory postmortem within 24 hours.",
  },
  {
    category: "account_ops",
    content:
      "Acme Corp Q3 QBR summary: expanded seat count to 420 engineers, requested faster staging previews and stricter change-control visibility before SOC2 Type II renewal.",
  },
  {
    category: "account_ops",
    content:
      "Acme Corp infrastructure note: production webhook endpoint runs behind Cloudflare WAF in us-east-1; standard maintenance windows historically ran Tuesday and Friday mornings.",
  },
  {
    category: "account_contract",
    content:
      "Northstar FinTech (PCI-DSS Level 1): Net-45 billing, dedicated VPC peering in eu-central-1, requires dual-approval before rotating webhook signing secrets or altering payment routing.",
  },
  {
    category: "account_sla",
    content:
      "Northstar FinTech escalation contact is Security Lead David Park; all production telemetry logs must scrub card PANs and API tokens before retention.",
  },
  {
    category: "account_contract",
    content:
      "Beacon Health (HIPAA Regulated) requires zero PHI retention in support summaries, strict US-West data residency, and quarterly BAA compliance attestation.",
  },
  {
    category: "account_sla",
    content:
      "Beacon Health clinical systems contact is Dr. Hannah Lin; emergency support escalations must never store patient MRN identifiers or diagnoses in shared memory.",
  },
];
