import Fastify, { type FastifyInstance } from "fastify";
import { config } from "./config.js";
import { pool } from "./db/pool.js";
import { resetData } from "./db/seed.js";
import { approvalRoutes } from "./routes/approvals.js";
import { auditRoutes } from "./routes/audit.js";
import { purchaseRoutes } from "./routes/purchases.js";

export function buildApp(): FastifyInstance {
  const app = Fastify({ logger: { level: process.env.LOG_LEVEL ?? "info" } });
  app.get("/health", async () => ({ ok: true }));
  app.register(purchaseRoutes);
  app.register(approvalRoutes);
  app.register(auditRoutes);
  if (config.enableTestReset) {
    // Test-only: wipe requests and audit events, keep synthetic users. Off unless ENABLE_TEST_RESET=1.
    app.post("/test/reset", async () => { await resetData(pool); return { ok: true }; });
  }
  return app;
}
