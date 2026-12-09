import type { PurchaseRequest, User } from "./types.js";

export const APPROVAL_LIMIT_PENCE = 500_000; // £5,000

export type ApprovalCheck =
  | { ok: true }
  | { ok: false; status: 403 | 409; error: string };

/** AC-1 / AC-4: who may approve which request. */
export function checkApproval(user: User, req: PurchaseRequest): ApprovalCheck {
  if (user.role !== "manager") return { ok: false, status: 403, error: "only_managers_approve" };
  if (user.department !== req.department) return { ok: false, status: 403, error: "other_department" };
  if (req.amountPence > APPROVAL_LIMIT_PENCE) return { ok: false, status: 403, error: "over_limit" };
  if (req.status === "rejected") return { ok: false, status: 409, error: "already_decided" };
  return { ok: true };
}
