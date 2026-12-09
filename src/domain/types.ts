export type Role = "requester" | "manager" | "finance";
export type Department = "ops" | "eng";
export type Status = "pending" | "approved" | "rejected";

export interface User { id: string; name: string; role: Role; department: Department | null }
export interface PurchaseRequest {
  id: number; title: string; amountPence: number; department: Department;
  requesterId: string; status: Status; createdAt: string;
}
export interface AuditEvent { id: number; requestId: number; type: string; actorId: string; actorName: string; at: string }
