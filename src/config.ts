export const config = {
  port: Number(process.env.PORT ?? 3000),
  host: process.env.HOST ?? "0.0.0.0",
  databaseUrl: process.env.DATABASE_URL ?? "postgres://app:app@localhost:54329/purchases",
  /** Only the verification sandbox and local dev turn this on. Never in staging or production. */
  enableTestReset: process.env.ENABLE_TEST_RESET === "1",
};
