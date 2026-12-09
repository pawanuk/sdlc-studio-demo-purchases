import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { authenticate } from "../auth.js";
import { pool } from "../db/pool.js";
import { addAudit, getRequest, insertRequest, listRequests } from "../db/repo.js";
import { canSubmit, canView } from "../domain/access.js";

const NewRequest = z.object({ title: z.string().trim().min(3).max(120), amountPence: z.number().int().positive().max(10_000_000) });
const IdParam = z.object({ id: z.coerce.number().int().positive() });

export async function purchaseRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", authenticate);

  app.post("/purchases", async (req, reply) => {
    const user = req.user!;
    if (!canSubmit(user)) return reply.code(403).send({ error: "forbidden" });
    const body = NewRequest.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: "invalid", issues: body.error.issues });
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const created = await insertRequest(client, { ...body.data, department: user.department!, requesterId: user.id });
      await addAudit(client, created.id, "Submitted", user.id);
      await client.query("COMMIT");
      return reply.code(201).send(created);
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  // New: list the requests the caller is allowed to see (same visibility rule as GET /purchases/:id).
  app.get("/purchases", async (req) => (await listRequests(pool)).filter((r) => canView(req.user!, r)));

  app.get("/purchases/:id", async (req, reply) => {
    const p = IdParam.safeParse(req.params);
    if (!p.success) return reply.code(400).send({ error: "invalid" });
    const found = await getRequest(pool, p.data.id);
    // Same answer for "missing" and "not yours", so ids can't be probed.
    if (!found || !canView(req.user!, found)) return reply.code(404).send({ error: "not_found" });
    return found;
  });
}
