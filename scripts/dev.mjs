// Local development without Docker: an embedded Postgres in .pg-data, then migrate and start the API.
import EmbeddedPostgres from "embedded-postgres";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const port = Number(process.env.PG_PORT ?? 54329);
const pg = new EmbeddedPostgres({ databaseDir: ".pg-data", user: "app", password: "app", port, persistent: true });
if (!existsSync(".pg-data/PG_VERSION")) await pg.initialise();
await pg.start();
try { await pg.createDatabase("purchases"); } catch { /* already exists */ }
const env = { HOST: "127.0.0.1", ...process.env, DATABASE_URL: `postgres://app:app@localhost:${port}/purchases`, ENABLE_TEST_RESET: "1" };
const run = (args) => new Promise((ok, fail) => spawn("node", args, { env, stdio: "inherit" }).on("exit", (c) => (c === 0 ? ok() : fail(c))));
await run(["dist/db/migrate.js"]);
const api = spawn("node", ["dist/server.js"], { env, stdio: "inherit" });
const stop = async () => { api.kill(); await pg.stop(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
