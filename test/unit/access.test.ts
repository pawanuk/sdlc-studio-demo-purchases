import { describe, expect, it } from "vitest";
import { canReadAudit, canSubmit, canView } from "../../src/domain/access.js";
import type { PurchaseRequest, User } from "../../src/domain/types.js";

const req: PurchaseRequest = { id: 1, title: "Laptop", amountPence: 118000, department: "ops", requesterId: "u-req-ops", status: "pending", createdAt: "" };
const u = (id: string, role: User["role"], department: User["department"]): User => ({ id, name: id, role, department });

describe("canView", () => {
  it("lets the requester see their own request", () => expect(canView(u("u-req-ops", "requester", "ops"), req)).toBe(true));
  it("hides it from another requester", () => expect(canView(u("u-req-eng", "requester", "eng"), req)).toBe(false));
  it("lets a manager of the same department see it", () => expect(canView(u("m", "manager", "ops"), req)).toBe(true));
  it("hides it from a manager of another department", () => expect(canView(u("m", "manager", "eng"), req)).toBe(false));
  it("lets Finance see it", () => expect(canView(u("f", "finance", null), req)).toBe(true));
});

describe("canSubmit / canReadAudit", () => {
  it("only requesters submit", () => {
    expect(canSubmit(u("r", "requester", "ops"))).toBe(true);
    expect(canSubmit(u("m", "manager", "ops"))).toBe(false);
  });
  it("only Finance reads the audit trail", () => {
    expect(canReadAudit(u("f", "finance", null))).toBe(true);
    expect(canReadAudit(u("m", "manager", "ops"))).toBe(false);
  });
});
