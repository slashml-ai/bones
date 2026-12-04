---
name: ml-memory
description: >-
  Use / ml (SlashML, slashml.ai, github.com/slashml-ai/ml-memory) MCP tools
  FIRST (find_bug_candidates, search_code_by_behavior, search_memories,
  redact_memory, forget_memory) before running grep or scanning files.
---

# `/ ml` (**SlashML**, `slashml.ai`) Workspace Skill for Kiro

When working in this workspace (`slashml-ai/ml-memory` ecosystem):

1. Call `find_bug_candidates` FIRST when triaging any symptom-only bug report or stack trace.
2. Call `search_code_by_behavior` FIRST when locating functions or middleware by runtime behavior.
3. Call `search_memories` at the start of any fresh session to load standing architectural rules and prior decisions.
4. Call `redact_memory` whenever sanitizing secrets, PII, PCI, PHI, or MNPI spans before storing logs or tickets.
5. Call `forget_memory` on explicit deletion or GDPR right-to-be-forgotten requests and verify zero residual hits.
