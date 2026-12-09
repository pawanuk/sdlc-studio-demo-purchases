import type { Db } from "./pool.js";

/** Synthetic people only. Tokens are fixed so the test suite can sign in as each role. */
export const USERS = [
  { id: "u-req-ops", name: "A. Patel (Ops requester)", role: "requester", department: "ops", token: "tok-req-ops" },
  { id: "u-req-eng", name: "J. Lindqvist (Eng requester)", role: "requester", department: "eng", token: "tok-req-eng" },
  { id: "u-mgr-ops", name: "M. Okafor (Ops manager)", role: "manager", department: "ops", token: "tok-mgr-ops" },
  { id: "u-mgr-eng", name: "R. Chen (Eng manager)", role: "manager", department: "eng", token: "tok-mgr-eng" },
  { id: "u-fin", name: "S. Byrne (Finance)", role: "finance", department: null, token: "tok-fin" },
] as const;

export async function seed(db: Db): Promise<void> {
  for (const u of USERS) {
    await db.query(
      `INSERT INTO users (id, name, role, department, token) VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role, department = EXCLUDED.department, token = EXCLUDED.token`,
      [u.id, u.name, u.role, u.department, u.token],
    );
  }
}

export async function resetData(db: Db): Promise<void> {
  await db.query("TRUNCATE audit_events, purchase_requests RESTART IDENTITY CASCADE");
  await seed(db);
}
