-- WU-2: raw-SQL layer — audit triggers, D4 CHECK trio, payment allocation guard.
-- None of the statements below match the destructive-DDL gate's pattern list
-- (DROP TABLE/COLUMN/CONSTRAINT/INDEX, TRUNCATE, RENAME, ALTER COLUMN SET NOT
-- NULL/TYPE), so no `-- destructive: approved` marker is required. Verified
-- against .github/scripts/check-destructive-migrations.sh's grep pattern.
--
-- No defensive `DROP ... IF EXISTS` guards anywhere below — this migration
-- runs exactly once against a database that provably does not have these
-- objects yet (design §13.1). `CREATE OR REPLACE FUNCTION` is the idempotent
-- form for functions; triggers/constraints are plain `CREATE`.

-- =============================================================================
-- 1a. Shared audit-row writer (task 6.1/6.4 fix — see bugfix note below).
--     A plain (non-trigger) function so it can be called from PL/pgSQL code,
--     unlike a `RETURNS trigger` function. PostgreSQL rejects calling a
--     trigger-typed function as an ordinary function ("trigger functions can
--     only be called as triggers") — this was hit for the first time by the
--     WU-6a `voidDocument()` integration test writing to the audited
--     `invoice` table via `audit_document_child_fn()`, which used to call
--     `audit_row_fn()` directly. Both trigger functions below now build
--     their INSERT via this shared helper instead of calling each other.
-- =============================================================================
CREATE OR REPLACE FUNCTION audit_write_fn(
  p_entity_type text,
  p_entity_id text,
  p_action text,
  p_old_row jsonb,
  p_new_row jsonb
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_actor text := nullif(current_setting('app.user_id', true), '');
  v_ip    text := nullif(current_setting('app.ip', true), '');
  v_ua    text := nullif(current_setting('app.user_agent', true), '');
BEGIN
  INSERT INTO "audit_log" ("entityType", "entityId", "action", "oldRow", "newRow", "actorUserId", "ip", "userAgent")
  VALUES (p_entity_type, p_entity_id, p_action, p_old_row, p_new_row, v_actor, v_ip, v_ua);
END;
$$;

-- =============================================================================
-- 1. Generic row-audit trigger function.
--    SECURITY DEFINER + a pinned search_path: SECURITY DEFINER without a
--    pinned search_path is a documented privilege-escalation vector.
--    Reads app.user_id / app.ip / app.user_agent via current_setting(..., true)
--    (missing_ok = true) — never raises when the GUC is unset, so a write
--    outside withActor() still commits with a NULL actor (D8: fail loudly in
--    the app, log NULL in the DB — never at the DB layer).
-- =============================================================================
CREATE OR REPLACE FUNCTION audit_row_fn() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id_col text := COALESCE(TG_ARGV[0], 'id');
  v_id     text;
BEGIN
  IF TG_OP = 'DELETE' THEN
    EXECUTE format('SELECT ($1).%I::text', v_id_col) INTO v_id USING OLD;
    PERFORM audit_write_fn(TG_TABLE_NAME::text, v_id, TG_OP, to_jsonb(OLD), NULL);
    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' AND to_jsonb(OLD) = to_jsonb(NEW) THEN
    RETURN NEW; -- no-op update: record nothing
  END IF;

  EXECUTE format('SELECT ($1).%I::text', v_id_col) INTO v_id USING NEW;
  PERFORM audit_write_fn(
    TG_TABLE_NAME::text, v_id, TG_OP,
    CASE WHEN TG_OP = 'UPDATE' THEN to_jsonb(OLD) ELSE NULL END,
    to_jsonb(NEW)
  );
  RETURN NEW;
END;
$$;

-- =============================================================================
-- 2. Document-child variant: identical behaviour, silent while the parent
--    document is a draft (D9) — avoids drowning audit_log in per-line churn
--    from every draft save. Builds the SAME audit-row shape as `audit_row_fn`
--    via the shared `audit_write_fn` helper (see 1a) instead of calling
--    `audit_row_fn()` directly — PostgreSQL does not allow calling a
--    trigger-typed function as an ordinary function.
-- =============================================================================
CREATE OR REPLACE FUNCTION audit_document_child_fn() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_doc_id text := COALESCE(NEW."documentId", OLD."documentId");
  v_status text;
  v_id_col text := COALESCE(TG_ARGV[0], 'id');
  v_id     text;
BEGIN
  SELECT "status"::text INTO v_status FROM "document" WHERE "id" = v_doc_id;
  IF v_status IS NULL OR v_status = 'draft' THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF TG_OP = 'DELETE' THEN
    EXECUTE format('SELECT ($1).%I::text', v_id_col) INTO v_id USING OLD;
    PERFORM audit_write_fn(TG_TABLE_NAME::text, v_id, TG_OP, to_jsonb(OLD), NULL);
    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' AND to_jsonb(OLD) = to_jsonb(NEW) THEN
    RETURN NEW; -- no-op update: record nothing
  END IF;

  EXECUTE format('SELECT ($1).%I::text', v_id_col) INTO v_id USING NEW;
  PERFORM audit_write_fn(
    TG_TABLE_NAME::text, v_id, TG_OP,
    CASE WHEN TG_OP = 'UPDATE' THEN to_jsonb(OLD) ELSE NULL END,
    to_jsonb(NEW)
  );
  RETURN NEW;
END;
$$;

-- =============================================================================
-- 3. Payment allocation guard (D11 backstop). App-layer locking is primary;
--    this deferred constraint trigger is the "a second write path bypasses
--    the service" backstop — the same class of bug as P9.
-- =============================================================================
CREATE OR REPLACE FUNCTION payment_allocation_guard_fn() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  v_pid   text := COALESCE(NEW."paymentId", OLD."paymentId");
  v_did   text := COALESCE(NEW."documentId", OLD."documentId");
  v_alloc numeric;
  v_cap   numeric;
BEGIN
  SELECT COALESCE(sum("amount"), 0) INTO v_alloc FROM "payment_allocation" WHERE "paymentId" = v_pid;
  SELECT "amount" INTO v_cap FROM "payment" WHERE "id" = v_pid;
  IF v_cap IS NOT NULL AND v_alloc > v_cap THEN
    RAISE EXCEPTION 'payment % over-allocated: % > %', v_pid, v_alloc, v_cap
      USING ERRCODE = 'check_violation';
  END IF;

  SELECT COALESCE(sum("amount"), 0) INTO v_alloc FROM "payment_allocation" WHERE "documentId" = v_did;
  SELECT "total" INTO v_cap FROM "document" WHERE "id" = v_did;
  IF v_cap IS NOT NULL AND v_alloc > v_cap THEN
    RAISE EXCEPTION 'document % over-allocated: % > %', v_did, v_alloc, v_cap
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NULL;
END;
$$;

-- =============================================================================
-- 4. Trigger attachment — 12 row-audit triggers (design §11.3 table list).
--    AFTER, not BEFORE: the audited row must be its final committed shape.
--    Rule that generalizes: every business table that carries issuer_id (or,
--    for document children, a documentId back to one that does) gets a
--    trigger. audit_log/domain_event/currency/exchange_rate/section+payment-
--    matrix tables/Better-Auth tables are deliberately excluded (D10).
-- =============================================================================
CREATE TRIGGER issuer_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "issuer"
  FOR EACH ROW EXECUTE FUNCTION audit_row_fn('id');

CREATE TRIGGER numbering_sequence_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "numbering_sequence"
  FOR EACH ROW EXECUTE FUNCTION audit_row_fn('id');

CREATE TRIGGER client_numbering_sequence_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "client_numbering_sequence"
  FOR EACH ROW EXECUTE FUNCTION audit_row_fn('id');

CREATE TRIGGER client_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "client"
  FOR EACH ROW EXECUTE FUNCTION audit_row_fn('id');

CREATE TRIGGER supplier_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "supplier"
  FOR EACH ROW EXECUTE FUNCTION audit_row_fn('id');

CREATE TRIGGER document_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "document"
  FOR EACH ROW EXECUTE FUNCTION audit_row_fn('id');

CREATE TRIGGER payment_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "payment"
  FOR EACH ROW EXECUTE FUNCTION audit_row_fn('id');

CREATE TRIGGER payment_allocation_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "payment_allocation"
  FOR EACH ROW EXECUTE FUNCTION audit_row_fn('id');

CREATE TRIGGER document_item_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "document_item"
  FOR EACH ROW EXECUTE FUNCTION audit_document_child_fn('id');

CREATE TRIGGER quote_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "quote"
  FOR EACH ROW EXECUTE FUNCTION audit_document_child_fn('documentId');

CREATE TRIGGER invoice_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "invoice"
  FOR EACH ROW EXECUTE FUNCTION audit_document_child_fn('documentId');

CREATE TRIGGER collection_account_audit_trg
  AFTER INSERT OR UPDATE OR DELETE ON "collection_account"
  FOR EACH ROW EXECUTE FUNCTION audit_document_child_fn('documentId');

-- =============================================================================
-- 5. Payment allocation guard constraint trigger. DEFERRABLE INITIALLY
--    DEFERRED: a transaction rewriting allocations row by row must not trip
--    mid-way if the final state is valid — checked once at commit.
-- =============================================================================
CREATE CONSTRAINT TRIGGER payment_allocation_guard_trg
  AFTER INSERT OR UPDATE OR DELETE ON "payment_allocation"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION payment_allocation_guard_fn();

-- =============================================================================
-- 6. D4 CHECK trio on "document" — replaces the spec's originally-proposed
--    partial unique index (superseded by ADR D4; see design §7.3 and spec's
--    "Numbering uniqueness without a partial index" requirement).
-- =============================================================================
ALTER TABLE "document"
  ADD CONSTRAINT document_number_matches_status
  CHECK (("status" = 'draft'::"DocumentStatus") = ("number" IS NULL));

ALTER TABLE "document"
  ADD CONSTRAINT document_numbering_fields_coherent
  CHECK (
    ("number" IS NULL AND "prefix" IS NULL AND "clientSequenceNumber" IS NULL AND "issuedAt" IS NULL)
    OR ("number" IS NOT NULL AND "prefix" IS NOT NULL AND "clientSequenceNumber" IS NOT NULL AND "issuedAt" IS NOT NULL)
  );

ALTER TABLE "document"
  ADD CONSTRAINT document_soft_delete_drafts_only
  CHECK ("deletedAt" IS NULL OR "status" = 'draft'::"DocumentStatus");

-- =============================================================================
-- 7. Type-literal CHECKs (D3) — pin each extension table's redundant `type`
--    column to its literal, so the composite FK (documentId, type) ->
--    document(id, type) can never point an invoice row at a quote document.
-- =============================================================================
ALTER TABLE "quote"              ADD CONSTRAINT quote_type_literal              CHECK ("type" = 'quote'::"DocumentType");
ALTER TABLE "invoice"            ADD CONSTRAINT invoice_type_literal            CHECK ("type" = 'invoice'::"DocumentType");
ALTER TABLE "collection_account" ADD CONSTRAINT collection_account_type_literal CHECK ("type" = 'collection'::"DocumentType");

-- =============================================================================
-- 8. Numbering sequence range coherence.
-- =============================================================================
ALTER TABLE "numbering_sequence"
  ADD CONSTRAINT numbering_sequence_range_coherent
  CHECK (
    ("rangeFrom" IS NULL AND "rangeTo" IS NULL)
    OR ("rangeFrom" IS NOT NULL AND "rangeTo" IS NOT NULL AND "rangeFrom" <= "rangeTo")
  );

-- =============================================================================
-- 9. Payment CHECKs — counterparty/direction coherence, positive amounts.
-- =============================================================================
ALTER TABLE "payment" ADD CONSTRAINT payment_counterparty_matches_direction CHECK (
  ("direction" = 'inbound'::"PaymentDirection"  AND "clientId"   IS NOT NULL AND "supplierId" IS NULL) OR
  ("direction" = 'outbound'::"PaymentDirection" AND "supplierId" IS NOT NULL AND "clientId"   IS NULL)
);
ALTER TABLE "payment"            ADD CONSTRAINT payment_amount_positive    CHECK ("amount" > 0);
ALTER TABLE "payment_allocation" ADD CONSTRAINT allocation_amount_positive CHECK ("amount" > 0);
