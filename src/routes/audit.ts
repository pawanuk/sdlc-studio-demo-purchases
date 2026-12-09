import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { authenticate } from "../auth.js";
import { pool } from "../db/pool.js";
import { listAudit } from "../db/repo.js";
import { canReadAudit } from "../domain/access.js";

const Query = z.object({ request: z.coerce.number().int().positive() });

export async function auditRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", authenticate);
  app.get("/audit", async (req, reply) => {
    if (!canReadAudit(req.user!)) return reply.code(403).send({ error: "forbidden" });
    const q = Query.safeParse(req.query);
    if (!q.success) return reply.code(400).send({ error: "invalid" });
    return listAudit(pool, q.data.request);
  });
}
