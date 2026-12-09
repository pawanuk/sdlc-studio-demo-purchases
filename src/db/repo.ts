import type { Db } from "./pool.js";
import type { AuditEvent, Department, PurchaseRequest } from "../domain/types.js";

const REQ_COLS = `id, title, amount_pence AS "amountPence", department, requester_id AS "requesterId", status, created_at AS "createdAt"`;

export async function insertRequest(db: Db, r: { title: string; amountPence: number; department: Department; requesterId: string }): Promise<PurchaseRequest> {
  const { rows } = await db.query<PurchaseRequest>(
    `INSERT INTO purchase_requests (title, amount_pence, department, requester_id) VALUES ($1, $2, $3, $4) RETURNING ${REQ_COLS}`,
    [r.title, r.amountPence, r.department, r.requesterId],
  );
  return rows[0]!;
}

export async function getRequest(db: Db, id: number): Promise<PurchaseRequest | undefined> {
  const { rows } = await db.query<PurchaseRequest>(`SELECT ${REQ_COLS} FROM purchase_requests WHERE id = $1`, [id]);
  return rows[0];
}

export async function addAudit(db: Db, requestId: number, type: string, actorId: string): Promise<void> {
  await db.query("INSERT INTO audit_events (request_id, type, actor_id) VALUES ($1, $2, $3)", [requestId, type, actorId]);
}

export async function listAudit(db: Db, requestId: number): Promise<AuditEvent[]> {
  const { rows } = await db.query<AuditEvent>(
    `SELECT e.id, e.request_id AS "requestId", e.type, e.actor_id AS "actorId", u.name AS "actorName", e.at
       FROM audit_events e JOIN users u ON u.id = e.actor_id WHERE e.request_id = $1 ORDER BY e.at, e.id`,
    [requestId],
  );
  return rows;
}

export async function listRequests(db: Db): Promise<PurchaseRequest[]> {
  const { rows } = await db.query<PurchaseRequest>(`SELECT ${REQ_COLS} FROM purchase_requests ORDER BY id`);
  return rows;
}
