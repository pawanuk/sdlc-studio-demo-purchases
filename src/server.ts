import { buildApp } from "./app.js";
import { config } from "./config.js";

const app = buildApp();
app.listen({ port: config.port, host: config.host }).catch((e) => { app.log.error(e); process.exit(1); });
