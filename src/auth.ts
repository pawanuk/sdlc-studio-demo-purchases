import type { FastifyReply, FastifyRequest } from "fastify";
import { pool } from "./db/pool.js";
import type { User } from "./domain/types.js";

declare module "fastify" {
  interface FastifyRequest { user?: User }
}

/** Synthetic bearer tokens (demo only). Real deployments would use an identity provider. */
export async function authenticate(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? "")?.[1];
  if (!token) return void reply.code(401).send({ error: "unauthenticated" });
  const { rows } = await pool.query<User>("SELECT id, name, role, department FROM users WHERE token = $1", [token]);
  if (!rows[0]) return void reply.code(401).send({ error: "unauthenticated" });
  req.user = rows[0];
}
