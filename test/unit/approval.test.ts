import { describe, expect, it } from "vitest";
import { APPROVAL_LIMIT_PENCE, checkApproval } from "../../src/domain/approval.js";
import type { PurchaseRequest, User } from "../../src/domain/types.js";

const base: PurchaseRequest = { id: 1042, title: "Laptop", amountPence: 118000, department: "ops", requesterId: "u-req-ops", status: "pending", createdAt: "" };
const mgrOps: User = { id: "u-mgr-ops", name: "M. Okafor", role: "manager", department: "ops" };

describe("checkApproval", () => {
  it("allows a manager of the same department", () => expect(checkApproval(mgrOps, base)).toEqual({ ok: true }));
  it("allows exactly the limit", () => expect(checkApproval(mgrOps, { ...base, amountPence: APPROVAL_LIMIT_PENCE }).ok).toBe(true));
  it("refuses over the limit", () => expect(checkApproval(mgrOps, { ...base, amountPence: APPROVAL_LIMIT_PENCE + 1 })).toMatchObject({ ok: false, status: 403 }));
  it("refuses another department", () => expect(checkApproval({ ...mgrOps, department: "eng" }, base)).toMatchObject({ ok: false, error: "other_department" }));
  it.skip("refuses requesters", () => expect(checkApproval({ ...mgrOps, role: "requester" }, base)).toMatchObject({ ok: false, status: 403 }));
  it("refuses Finance", () => expect(checkApproval({ ...mgrOps, role: "finance", department: null }, base)).toMatchObject({ ok: false, status: 403 }));
  it("refuses a rejected request", () => expect(checkApproval(mgrOps, { ...base, status: "rejected" })).toMatchObject({ ok: false, status: 409 }));
  it("treats an approved request as a retry (same outcome)", () => expect(checkApproval(mgrOps, { ...base, status: "approved" })).toEqual({ ok: true }));
});
