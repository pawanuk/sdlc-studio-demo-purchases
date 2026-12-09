# sdlc-studio-demo-purchases

**PurchaseApprovals**: a small API that is the *system under test* for SDLC Studio. Synthetic people and data only.

Requesters raise purchase requests; department managers approve them; Finance reads the audit trail.

- Docs: [discovery](docs/discovery.md) · [acceptance criteria](docs/acceptance-criteria.md) · [HLD](docs/hld.md)
- Ordinary CI: build & typecheck, lint, unit tests ([ci.yml](.github/workflows/ci.yml))
- Merges to `main` also need the required status **`sdlc-studio/verdict`**, published by SDLC Studio after its independent Playwright TypeScript suite runs against the PR's exact commit in a sandbox.

## Run locally (no Docker needed)
```bash
pnpm install && pnpm build
pnpm dev            # embedded Postgres on :54329, API on :3000, test reset enabled
```
Stack: Node 22, TypeScript, Fastify 5, Zod, Postgres (SQL migrations), Vitest.
