# Acceptance criteria: purchase approvals v1 (approved)

| ID | Criterion | Layer that proves it |
|---|---|---|
| AC-1 | A manager can approve a pending request in their own department, up to £5,000 (500,000 pence). | API (Studio suite) + unit |
| AC-2 | Finance sees who approved each request, and when, in the audit trail. | API (Studio suite) |
| AC-3 | A retried approval returns the same outcome and leaves exactly one Approved audit event. | API (Studio suite) |
| AC-4 | Requesters cannot approve requests (including their own); managers cannot approve other departments' requests, requests over £5,000, or decided requests. | API authz matrix (Studio suite) + unit |

**Not covered in v1:** two managers approving the same request at the same moment (concurrency), UI, notifications.

Source: [discovery.md](discovery.md).
