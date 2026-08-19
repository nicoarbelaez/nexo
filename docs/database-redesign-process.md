# Database redesign — process notes

The narrative record for `database-normalization-redesign`: why the reset
was authorized, what was deleted, how the CI gates were satisfied, the
work-unit sequence with its **actual** (not planned) verification results,
the raw-SQL inventory, the D4 story, and every real defect found and fixed
along the way. A future reader needs this so the migration deletion does
not read as a rule violation.

## Why the reset was authorized

There was **no production data** — the app had never been deployed. The
user explicitly authorized deleting every existing local-dev migration and
starting from one fresh init migration, given the cost of doing the
normalization right rises monotonically from that point on. This does
**not** generalize: AGENTS.md's "never edit already-applied migrations in
shared/prod" rule is unaffected — none of the ten deleted migrations were
ever applied anywhere but a local dev database, and a database that has
ever carried real data or been deployed cannot repeat this move.

## The ten deleted migrations

```
20260810141803_init
20260810224825_add_client
20260812050325_add_document
20260813045500_client_phone_e164
20260815013649_document_owner_created_at_index
20260817041311_document_item_icon
20260817160041_payment_plan_matrix
20260818031310_add_document_section_notes_kind
20260818031332_backfill_document_notes_to_section
20260818031435_drop_document_notes_column
```

`migration_lock.toml` was kept. `pnpm db:reset` wiped the local Postgres
volume; `pnpm db:migrate:dev --name init_normalized_schema` generated a
single fresh init migration from the new domain-split schema.

## How the CI gates were satisfied

**Destructive-DDL gate** (`.github/scripts/check-destructive-migrations.sh`):
diffs `prisma/migrations/**/migration.sql` with `--diff-filter=ACMR` and
fails on `DROP TABLE/COLUMN/CONSTRAINT/INDEX`, `TRUNCATE`,
`RENAME COLUMN/TO`, `ALTER COLUMN ... SET NOT NULL/TYPE` unless the file
also contains `-- destructive: approved`. Deleting the ten old directories
is invisible to it (`ACMR` excludes `D`). The fresh init migration is
`CREATE TYPE`/`CREATE TABLE`/`CREATE INDEX`/`INSERT` only — nothing
flagged, since there is no prior column to alter. The raw-SQL migration
(WU-2) is `CREATE OR REPLACE FUNCTION`/`CREATE TRIGGER`/
`CREATE CONSTRAINT TRIGGER`/`ALTER TABLE ... ADD CONSTRAINT ... CHECK` —
also nothing flagged, because no migration anywhere uses a defensive
`DROP ... IF EXISTS` guard (rule 17 in `docs/database-design.md`). Observed
result across every WU: exit code **0**.

**Drift gate**: `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema --exit-code`.
`--to-schema prisma/schema` is a folder path, not a file — `prisma.config.ts`
and `.github/workflows/ci.yml` were both updated to the folder path in
WU-0, the same work unit that split the schema. Observed result at the end
of every WU from WU-0 through WU-9: exit code **0**.

## Work-unit sequence — actual verification results

| WU    | Scope                                                                                                         | Actual result                                                                                                                                                                                                                                            |
| ----- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WU-0  | Schema-folder split spike; 4 hardcoded call sites fixed (not 3 — see below)                                   | `pnpm db:generate`/`db:migrate:status`/drift command all green; `pnpm validate` green                                                                                                                                                                    |
| WU-1  | Reset + fresh init migration, 12 domain `.prisma` files authored                                              | `pnpm db:reset` + `db:migrate:dev --name init_normalized_schema` exit 0; drift gate exit 0                                                                                                                                                               |
| WU-2  | Raw-SQL layer: audit functions/triggers, CHECK trio, payment guard                                            | 14 real-Postgres integration tests (actor attribution, missing-actor NULL, numbering concurrency with 2 real connections, soft-delete CHECK, payment over-allocation guard) all passed; drift gate exit 0; `pnpm validate`: 183 files / 838 tests passed |
| WU-3  | Better-Auth admin plugin + issuer module                                                                      | `@better-auth/cli generate` confirmed to target a file inside `prisma/schema/` directly (see the R2 finding below); 189 files / 864 tests passed; drift gate exit 0                                                                                      |
| WU-4  | Currency + money contract (`shared/money`)                                                                    | Rounding contract unit tests + INC-016 regression test green; `pnpm validate` green                                                                                                                                                                      |
| WU-5  | Client module                                                                                                 | Real pre-existing actor-wiring gap found and fixed (client mutations were not actor-wired at all before this WU); `pnpm validate` green end to end                                                                                                       |
| WU-6a | Document core plumbing (repository split, numbering, issue/void services, totals, status enum, domain events) | 119/119 documents-module tests green; drift gate exit 0; destructive gate exit 0; real production bug found and fixed (see below)                                                                                                                        |
| WU-6b | Quote module (issuer-aware issuance, transactional `afterCreate` hook)                                        | 191/191 quotes tests green; 892/892 full repo suite green; drift gate exit 0; destructive gate exit 0                                                                                                                                                    |
| WU-7  | PDF module (issuer from DB, Decimal-aware formatting)                                                         | `pnpm validate` green (tsc 0 errors, lint clean, `pnpm build` succeeds); real issuer-forwarding bug found and fixed (see below)                                                                                                                          |
| WU-8  | Payments + Suppliers modules (net-new)                                                                        | 919/919 full repo suite green; 0 typecheck errors; lint clean; drift gate exit 0; destructive gate exit 0; `pnpm build` succeeds with all new routes                                                                                                     |
| WU-9  | Documentation + closeout; flake fix                                                                           | See the final verification block in `sdd/database-normalization-redesign/apply-progress` (engram) for the exact numbers from this batch                                                                                                                  |

## Raw-SQL inventory

Everything Prisma cannot express, hand-written in a `--create-only`
migration (WU-2):

- `audit_row_fn()` — generic audit trigger function; `to_jsonb(OLD/NEW)`, actor/ip/user-agent read via `current_setting(..., true)` (missing-ok), parameterized id column via `TG_ARGV[0]` because `quote`/`invoice`/`collection_account` key on `document_id`, not `id`.
- `audit_document_child_fn()` — delegates to `audit_row_fn()`; skips writing an audit row while the parent `document.status = 'draft'`, so editing a draft's line items does not drown `audit_log` in per-keystroke-save churn.
- `payment_allocation_guard_fn()` — the DB backstop for over-allocation, attached as a `DEFERRABLE INITIALLY DEFERRED` constraint trigger so a transaction rewriting several allocation rows only gets checked once, at commit.
- 12 `AFTER INSERT OR UPDATE OR DELETE ... FOR EACH ROW` triggers (see `docs/database-design.md` rule 9 for the exact table list and exclusions) + 1 `CREATE CONSTRAINT TRIGGER` for the payment guard.
- 10 `CHECK` constraints: the document numbering trio (`document_number_matches_status`, `document_numbering_fields_coherent`, `document_soft_delete_drafts_only`), 3 type-literal CHECKs (`quote_type_literal`/`invoice_type_literal`/`collection_account_type_literal`), `numbering_sequence_range_coherent`, and the 3 payment CHECKs (`payment_counterparty_matches_direction`, `payment_amount_positive`, `allocation_amount_positive`).

None of these object classes (functions, triggers, CHECK constraints,
constraint triggers) are modeled by Prisma's datamodel, so none of them are
visible to the drift gate — confirmed empirically in WU-2, not just
reasoned about.

## The D4 story — the partial index that was never written

The original spec text called for
`CREATE UNIQUE INDEX ... ON document (issuer_id, type, number) WHERE deleted_at IS NULL`
to fix P10 (soft-deleted documents holding their number forever). Design
found the predicate vacuous once two other locked rules are combined:
`number` is assigned only at issuance (a draft has `number IS NULL`), and
voiding an issued document **burns** the number rather than deleting the
row. So any row with a non-NULL `number` is, by construction, never
soft-deleted — the `WHERE deleted_at IS NULL` clause filters nothing, and
PostgreSQL's default NULL-distinct semantics already let unlimited
soft-deleted drafts (`number = NULL`) coexist without collision under a
**plain** unique index.

**Decision (D4):** a plain `@@unique([issuerId, type, number])`, expressed
directly in `document.prisma`, plus a CHECK trio
(`document_number_matches_status`, `document_numbering_fields_coherent`,
`document_soft_delete_drafts_only`) that turns the two premises into
constraints instead of trusted conventions. The third CHECK
(`document_soft_delete_drafts_only`) is what actually prevents the illegal
state — a partial index would have silently _permitted_ soft-deleting an
issued invoice and merely freed its number, which is precisely the DIAN
consecutiveness violation the redesign exists to prevent.

**What this bought:** the partial unique index was the only raw-SQL object
in the entire proposal that belonged to an object class Prisma also
models (indexes) — the one genuine drift-gate risk in the whole change.
Removing it means every remaining raw-SQL object belongs to a class Prisma
does not model at all, so the drift gate has nothing left to possibly
collide with. The empirical WU-2 gate still ran; the expected answer moved
from "hopefully green" to "obviously green", and it was, at exit code 0.

## The four hardcoded schema-path call sites

The initial proposal counted three; design found a fourth, silent one:

1. `prisma.config.ts` — `schema: 'prisma/schema.prisma'` → `'prisma/schema'`
2. `.github/workflows/ci.yml` — `--to-schema prisma/schema.prisma` → `--to-schema prisma/schema`
3. `AGENTS.md` — prose references to the single schema file, updated to the folder + `--create-only` raw-SQL section
4. **`generator client.output`** — `"../src/generated/prisma"` → `"../../src/generated/prisma"`. This one is silent: `output` resolves relative to the file declaring the `generator` block, and moving that block from `prisma/schema.prisma` into `prisma/schema/schema.prisma` adds one directory level. Missing it makes `prisma generate` write to `prisma/generated/prisma` instead, `@/generated/prisma` stops resolving, and `assertPrismaDelegates` (the existing INC-008 guard) throws at runtime with a message pointing nowhere near the real cause. WU-0 asserted `src/generated/prisma` was regenerated and `prisma/generated/` did not exist, specifically to catch this.

## R2 finding — `@better-auth/cli generate` against the schema folder

See the full finding preserved verbatim below (originally recorded during
WU-3, before this file's narrative sections existed).

### `@better-auth/cli generate` against the multi-file schema folder

**Question (design §17, risk R2):** can `@better-auth/cli generate` cleanly
target a file living inside `prisma/schema/` (the multi-file layout, D1), or
does it require a single-file schema and need the scratch-path +
manual-diff fallback?

**Answer: yes, it can target a file inside the folder directly** — with two
caveats, both harmless in practice.

Command that works:

```bash
pnpm dlx @better-auth/cli generate \
  --config "src/modules/auth/services/auth.ts" \
  --output "prisma/schema/auth.prisma" \
  -y
```

Result: `Your schema is already up to date.` (exit 0, `auth.prisma`
untouched) — confirming the hand-authored `role`/`banned`/`banReason`/
`banExpires` (on `User`) and `impersonatedBy` (on `Session`) fields added
for the `admin()` plugin in WU-3 match byte-for-byte what the CLI itself
would generate from the live `betterAuth()` config.

Caveats found while verifying:

1. **`--config` must be passed explicitly.** The CLI's convention-based
   auto-discovery (`auth.ts` at the project root) does not find
   `src/modules/auth/services/auth.ts` — this is about where `auth.ts`
   lives, not about the schema folder layout; it would fail identically
   against a single-file `prisma/schema.prisma` layout too.
2. **`@better-auth/cli` is a separately versioned, currently deprecated
   package** (`@better-auth/cli@1.4.21`) that resolves independently of the
   installed `better-auth@1.6.26`. `pnpm dlx` also pulls in its own
   transitive `@prisma/client@5.22.0` and `better-sqlite3` — these belong
   to the CLI's own dependency tree and do not affect this repo's Prisma
   client or any migration. Don't be alarmed by the deprecation warning or
   the unrelated Prisma 5 client noise, and don't `approve-builds` for the
   CLI's own sqlite dependency.

**Consequence:** the scratch-path + manual-diff fallback described in the
design was not needed. The exact command above is the one to re-run after
any future Better Auth plugin change, per `AGENTS.md`'s "Prisma migrations"
section (`pnpm db:migrate:dev` still owns turning the resulting
`auth.prisma` diff into a real migration).

## Real defects found and fixed during apply (not just designed around)

Each of these is also recorded in `docs/incidents.md` with its own entry;
this list cross-references them for the redesign narrative.

- **WU-6a — `audit_document_child_fn()` calling `audit_row_fn()` as a plain
  function.** `audit_document_child_fn()`'s body did `RETURN audit_row_fn()`
  — calling a trigger-typed function as if it were a plain function, which
  PostgreSQL rejects at runtime. Fixed by extracting the actual `INSERT`
  into a new plain helper `audit_write_fn(...)`, called via `PERFORM` from
  both trigger functions. Caught by Strict TDD (the WU-2 integration tests
  re-run after the fix, still green), not by design review — a genuine
  runtime defect the design's SQL sketch did not surface until it actually
  ran against Postgres.
- **WU-7 — `QuoteTemplate` not forwarding the resolved issuer.** Found and
  fixed while wiring `resolveIssuerForDocument()` into the PDF templates.
- **WU-9 — the parallel-test-file issuer-count flake.** `create-client.integration.test.ts`'s
  "auto-defaults the sole issuer" test intermittently failed with
  `ClientIssuerRequiredError` under the full suite (never in isolation) —
  Vitest runs integration test files in parallel worker processes against
  the same live Postgres instance, and a sibling file
  (`create-issuer.integration.test.ts`) creating/deleting its own `Issuer`
  rows could transiently make the ambient issuer count 2 instead of 1 at
  the exact moment this test's `resolveClientIssuerId()` call ran. Fixed by
  passing an explicit `issuerId` instead of relying on the ambient count —
  `resolveClientIssuerId`'s single-issuer branch still returns
  `issuers[0].id` regardless of what's passed, so the auto-default code
  path is still exercised, but the test no longer requires the ambient
  count to be exactly 1 to pass. A new regression test creates a second,
  "foreign" issuer to simulate the race deterministically and proves the
  fix holds even with 2 issuers present.
