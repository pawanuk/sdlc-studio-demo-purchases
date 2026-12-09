-- Approval decisions: who decided and when, alongside the request.
ALTER TABLE purchase_requests ADD COLUMN IF NOT EXISTS decided_by TEXT REFERENCES users(id);
ALTER TABLE purchase_requests ADD COLUMN IF NOT EXISTS decided_at TIMESTAMPTZ;
