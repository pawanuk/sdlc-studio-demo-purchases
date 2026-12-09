# High-level design: purchase approvals (one page)

## State
`pending` → `approved` | `rejected`. Decisions are final.

## Approve (POST /purchases/:id/approve)
1. Authenticate (bearer token → user).
2. Load the request; 404 if missing or not visible to the caller.
3. Rules: caller is a manager, same department, amount ≤ 500,000 pence, status is pending.
4. In one transaction: set status to approved **only if still pending**, then write one `Approved` audit event.
5. A retry of an approval that already happened returns the same outcome and writes nothing.

## Audit event
`audit_events(request_id, type, actor_id, at)`, read by Finance through `GET /audit?request=<id>`.

## Test boundaries
| Layer | Owner | What it proves |
|---|---|---|
| Unit (Vitest, this repo) | Developer | Rule functions in isolation |
| Ordinary CI (this repo) | Developer | Build, typecheck, lint, unit |
| Independent API suite (Playwright TS, **SDLC Studio repo**) | QA / Studio | Acceptance criteria end to end through the API, as each role, against a real Postgres, in a sandbox |
