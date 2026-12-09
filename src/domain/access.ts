import type { PurchaseRequest, User } from "./types.js";

/** Who may read a purchase request: its requester, a manager of its department, or Finance. */
export function canView(user: User, req: PurchaseRequest): boolean {
  if (user.role === "finance") return true;
  if (user.role === "manager") return user.department === req.department;
  return user.id === req.requesterId;
}

/** Only requesters raise purchase requests, and only for their own department. */
export function canSubmit(user: User): boolean {
  return user.role === "requester" && user.department !== null;
}

/** Only Finance reads the audit trail. */
export function canReadAudit(user: User): boolean {
  return user.role === "finance";
}
