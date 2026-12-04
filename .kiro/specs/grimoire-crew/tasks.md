# Implementation Tasks: `grimoire-crew`

- [x] 1. Create evolving enterprise account history, policy reversal, and synthetic secret/PII fixtures in `apps/grimoire-crew/src/fixtures.ts`.
- [x] 2. Declare the `grimoire-crew` `DomainManifest` (roles, redaction presets, compliance scenarios) in `apps/grimoire-crew/src/manifest.ts`.
- [x] 3. Wire the minimal entrypoint (`createBonesServer`) in `apps/grimoire-crew/src/server.ts`.
- [ ] 4. Verify live policy-reversal recall, `redact_memory` spans, `read_only` write rejection, and surgical `forget_memory` against `https://api.slashml.ai`.
- [ ] 5. Deploy live public URL and record the 1-minute App 2 demo segment.
