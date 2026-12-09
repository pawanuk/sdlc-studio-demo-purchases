import type { PurchaseRequest, User } from "./types.js";

export const APPROVAL_LIMIT_PENCE = 500_000; // £5,000

export type ApprovalCheck =
  | { ok: true }
  | { ok: false; status: 403 | 409; error: string };

type Rule = { fails: (user: User, req: PurchaseRequest) => boolean; status: 403 | 409; error: string };

/** AC-1 / AC-4 as an ordered rule table: the first failing rule decides. */
const RULES: Rule[] = [
  { fails: (u) => u.role !== "manager", status: 403, error: "only_managers_approve" },
  { fails: (u, r) => u.department !== r.department, status: 403, error: "other_department" },
  { fails: (_u, r) => r.amountPence > APPROVAL_LIMIT_PENCE, status: 403, error: "over_limit" },
  { fails: (_u, r) => r.status === "rejected", status: 409, error: "already_decided" },
];

export function checkApproval(user: User, req: PurchaseRequest): ApprovalCheck {
  const broken = RULES.find((rule) => rule.fails(user, req));
  return broken ? { ok: false, status: broken.status, error: broken.error } : { ok: true };
}
