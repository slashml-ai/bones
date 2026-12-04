---
inclusion: always
---

# Technical Steering: TypeScript, `@slashml/memory` & Code Quality

- **Runtime:** Node.js >= 18 with strict ESM TypeScript (`"module": "NodeNext"`).
- **Dependencies:** Keep `packages/bones-core/` dependency-minimal (`@slashml/memory` + Node standard library) so the skeleton stays small, auditable, and easy to port to Cloudflare Workers or standalone containers.
- **No Duplicated Logic:** Shared routing, JSON parsing, HTML escaping, telemetry recording, and `@slashml/memory` wrappers belong strictly in `packages/bones-core/src/`.
- **Error Handling:** Surface `SlashMLAPIError` status codes (such as `403` when a `read_only` agent attempts a write) cleanly in both the API JSON response and the Live `/ ml` Telemetry HUD so least-privilege enforcement is directly observable.
- **Public Hygiene:** Never commit `.env` files or live API keys. Keep `.kiro/` committed at repository root at all times.
