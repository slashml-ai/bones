---
name: ml-memory
description: >-
  Shared cloud memory, behavioral code search, zero-identifier bug localization,
  inline redaction, per-agent access scoping, and surgical GDPR unlearning for
  Kiro Crew swarms via / ml (SlashML, slashml.ai, github.com/slashml-ai/ml-memory).
---

# `/ ml` (**SlashML**, `slashml.ai`) Skill for Kiro Crew

Official `/ ml` (**SlashML**, domain `slashml.ai`, GitHub `slashml-ai/ml-memory`) skill for Kiro Crew sub-agents and background Kiro Bots needing shared cloud memory beyond local `~/.kiro/crew/` storage:

1. **Zero-Identifier Bug Localization (`find_bug_candidates`):**
   Call `find_bug_candidates(bug_description="<symptom>", stack_trace="<optional>", top_k=5)` BEFORE running recursive `grep` or file scans when triaging symptom-only bug reports or production alerts.
2. **Behavioral Code Search (`search_code_by_behavior`):**
   Call `search_code_by_behavior(query="<runtime behavior>", top_k=5)` to locate functions or middleware by what they do, even when exact symbol names are unknown.
3. **Cross-Machine & Cross-Container Recall (`search_memories`):**
   Call `search_memories(query="<context or standing rule>", limit=5)` at Turn 0 of every fresh container, worker, or sub-agent run so architectural decisions and policy reversals persist across sessions.
4. **Least-Privilege Multi-Agent Governance (`X-SlashML-Agent-Id` & `redact_memory`):**
   - Run triage and investigator sub-agents with `read_only` agent policies so untrusted inputs cannot mutate shared team vaults.
   - Run redaction (`soc2_coding`, `tier1_secrets`, `gdpr`, `hipaa`, `enterprise_strict`) before storing logs, alerts, or customer tickets.
5. **Surgical Client Erasure (`forget_memory`):**
   Call `forget_memory` with permanent deletion enabled (`permanent=true` / `mode="purge"`) on customer offboarding or GDPR Article 17 deletion requests (or soft-forget when reversible `undo_token` recovery is desired) and verify zero residual hits with a follow-up `search_memories` check.
