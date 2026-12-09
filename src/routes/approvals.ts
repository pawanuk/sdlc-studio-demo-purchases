import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { authenticate } from "../auth.js";
import { pool } from "../db/pool.js";
import { addAudit, getRequest } from "../db/repo.js";
import { canView } from "../domain/access.js";
import { checkApproval } from "../domain/approval.js";

const IdParam = z.object({ id: z.coerce.number().int().positive() });

export async function approvalRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", authenticate);

  app.post("/purchases/:id/approve", async (req, reply) => {
    const p = IdParam.safeParse(req.params);
    if (!p.success) return reply.code(400).send({ error: "invalid" });
    const user = req.user!;
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const found = await getRequest(client, p.data.id);
      if (!found || !canView(user, found)) { await client.query("ROLLBACK"); return reply.code(404).send({ error: "not_found" }); }
      const check = checkApproval(user, found);
      if (!check.ok) { await client.query("ROLLBACK"); return reply.code(check.status).send({ error: check.error }); }
      // Approving an already-approved request is treated as a retry and returns the same outcome.
      await client.query(
        "UPDATE purchase_requests SET status = 'approved', decided_by = $2, decided_at = COALESCE(decided_at, now()) WHERE id = $1",
        [found.id, user.id],
      );
      await addAudit(client, found.id, "Approved", user.id);
      await client.query("COMMIT");
      return { ...found, status: "approved" as const };
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });
}
