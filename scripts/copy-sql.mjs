// Copies SQL migrations next to the compiled migrate.js (tsc does not copy non-TS files).
import { cpSync } from "node:fs";
cpSync("src/db/migrations", "dist/db/migrations", { recursive: true });
