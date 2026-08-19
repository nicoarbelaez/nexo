// Loads `.env` into `process.env` inside each Vitest worker so integration
// tests (real Postgres connections, e.g. `withActor()` / audit-trigger
// tests) see `DATABASE_URL` the same way `pnpm dev` / Prisma CLI do.
// Vitest workers do not inherit dotenv-loaded vars from the parent config
// process, so this must run per test file via `setupFiles`, not once in
// `vitest.config.mts`.
import 'dotenv/config';
