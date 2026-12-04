# Design: `necromancer-crew`

## Crew Role Topology
- **`necromancer-investigator` (`accessMode: "read_only"`, `redactPolicy: "soc2_coding"`):**
  Triages incoming user bug reports and stack traces using `find_bug_candidates` and `search_code_by_behavior`. Cannot mutate shared team memory.
- **`necromancer-fix-planner` (`accessMode: "read_write"`, `redactPolicy: "soc2_coding"`):**
  Indexes repository symbols (`kind: "code_symbol"`), writes verified root-cause findings and standing architecture rules, and checks new prompts via `/ ml` `intervene`.

## Divergent Domain Fixtures (`apps/necromancer-crew/src/fixtures.ts`)
- A compact, realistic e-commerce payment and checkout service (token-bucket rate limiter, idempotency guard, webhook retry dispatcher, promo-code discount ledger, currency rounding helper).
- Three realistic user-facing customer support bug tickets written in plain English (describing observable checkout behavior rather than internal file or function names) to evaluate lexical keyword lookup alongside `/ ml` behavioral code search.
