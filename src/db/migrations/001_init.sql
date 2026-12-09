CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('requester', 'manager', 'finance')),
  department  TEXT CHECK (department IN ('ops', 'eng')),
  token       TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS purchase_requests (
  id            SERIAL PRIMARY KEY,
  title         TEXT NOT NULL,
  amount_pence  INTEGER NOT NULL CHECK (amount_pence > 0),
  department    TEXT NOT NULL CHECK (department IN ('ops', 'eng')),
  requester_id  TEXT NOT NULL REFERENCES users(id),
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_events (
  id          SERIAL PRIMARY KEY,
  request_id  INTEGER NOT NULL REFERENCES purchase_requests(id),
  type        TEXT NOT NULL,
  actor_id    TEXT NOT NULL REFERENCES users(id),
  at          TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS audit_events_request ON audit_events(request_id);
