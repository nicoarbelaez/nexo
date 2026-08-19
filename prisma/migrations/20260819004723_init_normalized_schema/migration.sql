-- CreateEnum
CREATE TYPE "ClientKind" AS ENUM ('individual', 'company');

-- CreateEnum
CREATE TYPE "TaxIdType" AS ENUM ('nit', 'cc', 'ce', 'other');

-- CreateEnum
CREATE TYPE "ClientStatus" AS ENUM ('prospect', 'active', 'archived');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('quote', 'collection', 'invoice');

-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('draft', 'issued', 'sent', 'accepted', 'rejected', 'expired', 'voided');

-- CreateEnum
CREATE TYPE "DocumentSectionKind" AS ENUM ('icon_list', 'feature_group', 'rich_text', 'notes');

-- CreateEnum
CREATE TYPE "PaymentBasis" AS ENUM ('percent', 'amount');

-- CreateEnum
CREATE TYPE "PaymentDirection" AS ENUM ('inbound', 'outbound');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('cash', 'bank_transfer', 'card', 'check', 'other');

-- CreateTable
CREATE TABLE "audit_log" (
    "id" BIGSERIAL NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "oldRow" JSONB,
    "newRow" JSONB,
    "actorUserId" TEXT,
    "ip" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "domain_event" (
    "id" BIGSERIAL NOT NULL,
    "issuerId" TEXT,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "actorUserId" TEXT,
    "payload" JSONB,
    "occurredAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "domain_event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,
    "username" TEXT,
    "displayUsername" TEXT,
    "role" TEXT,
    "banned" BOOLEAN DEFAULT false,
    "banReason" TEXT,
    "banExpires" TIMESTAMPTZ(6),

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(6) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,
    "impersonatedBy" TEXT,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMPTZ(6),
    "refreshTokenExpiresAt" TIMESTAMPTZ(6),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(6) NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "client" (
    "id" TEXT NOT NULL,
    "issuerId" TEXT NOT NULL,
    "ownerUserId" TEXT NOT NULL,
    "kind" "ClientKind" NOT NULL,
    "displayName" TEXT NOT NULL,
    "legalName" TEXT,
    "tradeName" TEXT,
    "primaryContactName" TEXT,
    "taxIdType" "TaxIdType" NOT NULL,
    "taxIdNumber" TEXT NOT NULL,
    "taxIdDv" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "website" TEXT,
    "logoUrl" TEXT,
    "addressLine" TEXT,
    "city" TEXT,
    "region" TEXT,
    "postalCode" TEXT,
    "country" TEXT NOT NULL DEFAULT 'CO',
    "status" "ClientStatus" NOT NULL DEFAULT 'active',
    "notes" TEXT,
    "defaultCurrencyCode" CHAR(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,
    "deletedAt" TIMESTAMPTZ(6),

    CONSTRAINT "client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collection_account" (
    "documentId" TEXT NOT NULL,
    "type" "DocumentType" NOT NULL,
    "periodFrom" DATE,
    "periodTo" DATE,
    "serviceSummary" TEXT,
    "dueDate" DATE,

    CONSTRAINT "collection_account_pkey" PRIMARY KEY ("documentId")
);

-- CreateTable
CREATE TABLE "currency" (
    "code" CHAR(3) NOT NULL,
    "name" TEXT NOT NULL,
    "symbol" TEXT NOT NULL,
    "minorUnit" INTEGER NOT NULL DEFAULT 2,

    CONSTRAINT "currency_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "exchange_rate" (
    "id" TEXT NOT NULL,
    "baseCurrencyCode" CHAR(3) NOT NULL,
    "quoteCurrencyCode" CHAR(3) NOT NULL,
    "rateDate" DATE NOT NULL,
    "rate" DECIMAL(18,8) NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exchange_rate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document" (
    "id" TEXT NOT NULL,
    "issuerId" TEXT NOT NULL,
    "ownerUserId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "type" "DocumentType" NOT NULL,
    "status" "DocumentStatus" NOT NULL DEFAULT 'draft',
    "prefix" TEXT,
    "number" INTEGER,
    "clientSequenceNumber" INTEGER,
    "version" INTEGER NOT NULL DEFAULT 1,
    "parentDocumentId" TEXT,
    "title" TEXT NOT NULL,
    "concept" TEXT,
    "city" TEXT,
    "issueDate" DATE,
    "validUntil" DATE,
    "currencyCode" CHAR(3) NOT NULL,
    "clientSnapshot" JSONB,
    "subtotal" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "discountTotal" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "taxTotal" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "withholdingTotal" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "total" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "issuedAt" TIMESTAMPTZ(6),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,
    "deletedAt" TIMESTAMPTZ(6),

    CONSTRAINT "document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_item" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "quantity" DECIMAL(18,4) NOT NULL,
    "unit" TEXT,
    "unitPrice" DECIMAL(18,4) NOT NULL,
    "discountRate" DECIMAL(7,4),
    "taxRate" DECIMAL(7,4) NOT NULL DEFAULT 19,
    "withholdingRate" DECIMAL(7,4),
    "taxAmount" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "lineSubtotal" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "lineTotal" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "icon" TEXT,
    "parentItemId" TEXT,

    CONSTRAINT "document_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_section" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "kind" "DocumentSectionKind" NOT NULL,
    "title" TEXT NOT NULL,

    CONSTRAINT "document_section_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_section_item" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "icon" TEXT,
    "text" TEXT NOT NULL,

    CONSTRAINT "document_section_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_payment_column" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "key" TEXT NOT NULL,
    "header" TEXT NOT NULL,
    "basis" "PaymentBasis" NOT NULL,

    CONSTRAINT "document_payment_column_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_payment_row" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "concept" TEXT NOT NULL,
    "total" DECIMAL(18,4) NOT NULL DEFAULT 0,

    CONSTRAINT "document_payment_row_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_payment_cell" (
    "id" TEXT NOT NULL,
    "rowId" TEXT NOT NULL,
    "columnId" TEXT NOT NULL,
    "percent" DECIMAL(7,4),
    "amount" DECIMAL(18,4) NOT NULL DEFAULT 0,

    CONSTRAINT "document_payment_cell_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice" (
    "documentId" TEXT NOT NULL,
    "type" "DocumentType" NOT NULL,
    "dueDate" DATE,
    "paymentTermsDays" INTEGER,
    "paymentTermsNote" TEXT,
    "cufe" TEXT,
    "dianAuthorizationNumber" TEXT,
    "resolutionNumberSnapshot" TEXT,
    "resolutionRangeFrom" INTEGER,
    "resolutionRangeTo" INTEGER,
    "voidedAt" TIMESTAMPTZ(6),
    "voidReason" TEXT,

    CONSTRAINT "invoice_pkey" PRIMARY KEY ("documentId")
);

-- CreateTable
CREATE TABLE "issuer" (
    "id" TEXT NOT NULL,
    "legalName" TEXT NOT NULL,
    "tradeName" TEXT,
    "taxIdType" "TaxIdType" NOT NULL DEFAULT 'nit',
    "taxIdNumber" TEXT NOT NULL,
    "taxIdDv" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "website" TEXT,
    "logoUrl" TEXT,
    "signatureImageUrl" TEXT,
    "signatureNote" TEXT,
    "addressLine" TEXT,
    "city" TEXT,
    "region" TEXT,
    "postalCode" TEXT,
    "country" TEXT NOT NULL DEFAULT 'CO',
    "defaultCurrencyCode" CHAR(3) NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "issuer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "numbering_sequence" (
    "id" TEXT NOT NULL,
    "issuerId" TEXT NOT NULL,
    "documentType" "DocumentType" NOT NULL,
    "prefix" TEXT NOT NULL DEFAULT '',
    "lastNumber" INTEGER NOT NULL DEFAULT 0,
    "resolutionNumber" TEXT,
    "rangeFrom" INTEGER,
    "rangeTo" INTEGER,
    "resolutionValidFrom" DATE,
    "resolutionValidUntil" DATE,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "numbering_sequence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "client_numbering_sequence" (
    "id" TEXT NOT NULL,
    "issuerId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "documentType" "DocumentType" NOT NULL,
    "lastNumber" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "client_numbering_sequence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment" (
    "id" TEXT NOT NULL,
    "issuerId" TEXT NOT NULL,
    "ownerUserId" TEXT NOT NULL,
    "direction" "PaymentDirection" NOT NULL,
    "clientId" TEXT,
    "supplierId" TEXT,
    "paidAt" DATE NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "currencyCode" CHAR(3) NOT NULL,
    "method" "PaymentMethod" NOT NULL,
    "reference" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,
    "deletedAt" TIMESTAMPTZ(6),

    CONSTRAINT "payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_allocation" (
    "id" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_allocation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quote" (
    "documentId" TEXT NOT NULL,
    "type" "DocumentType" NOT NULL,
    "templateKey" TEXT NOT NULL DEFAULT 'default',
    "validityDays" INTEGER,
    "acceptedAt" TIMESTAMPTZ(6),
    "rejectedAt" TIMESTAMPTZ(6),
    "rejectionNote" TEXT,

    CONSTRAINT "quote_pkey" PRIMARY KEY ("documentId")
);

-- CreateTable
CREATE TABLE "supplier" (
    "id" TEXT NOT NULL,
    "issuerId" TEXT NOT NULL,
    "ownerUserId" TEXT NOT NULL,
    "kind" "ClientKind" NOT NULL,
    "displayName" TEXT NOT NULL,
    "legalName" TEXT,
    "taxIdType" "TaxIdType" NOT NULL,
    "taxIdNumber" TEXT NOT NULL,
    "taxIdDv" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "addressLine" TEXT,
    "city" TEXT,
    "region" TEXT,
    "postalCode" TEXT,
    "country" TEXT NOT NULL DEFAULT 'CO',
    "bankName" TEXT,
    "bankAccountType" TEXT,
    "bankAccountNumber" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,
    "deletedAt" TIMESTAMPTZ(6),

    CONSTRAINT "supplier_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "audit_log_entityType_entityId_createdAt_idx" ON "audit_log"("entityType", "entityId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_log_actorUserId_createdAt_idx" ON "audit_log"("actorUserId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_log_createdAt_idx" ON "audit_log"("createdAt");

-- CreateIndex
CREATE INDEX "domain_event_entityType_entityId_occurredAt_idx" ON "domain_event"("entityType", "entityId", "occurredAt");

-- CreateIndex
CREATE INDEX "domain_event_type_occurredAt_idx" ON "domain_event"("type", "occurredAt");

-- CreateIndex
CREATE INDEX "domain_event_issuerId_occurredAt_idx" ON "domain_event"("issuerId", "occurredAt");

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_username_key" ON "user"("username");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "account"("userId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE INDEX "client_issuerId_createdAt_idx" ON "client"("issuerId", "createdAt");

-- CreateIndex
CREATE INDEX "client_issuerId_status_idx" ON "client"("issuerId", "status");

-- CreateIndex
CREATE INDEX "client_ownerUserId_idx" ON "client"("ownerUserId");

-- CreateIndex
CREATE INDEX "client_defaultCurrencyCode_idx" ON "client"("defaultCurrencyCode");

-- CreateIndex
CREATE INDEX "client_deletedAt_idx" ON "client"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "collection_account_documentId_type_key" ON "collection_account"("documentId", "type");

-- CreateIndex
CREATE INDEX "exchange_rate_quoteCurrencyCode_rateDate_idx" ON "exchange_rate"("quoteCurrencyCode", "rateDate");

-- CreateIndex
CREATE UNIQUE INDEX "exchange_rate_baseCurrencyCode_quoteCurrencyCode_rateDate_key" ON "exchange_rate"("baseCurrencyCode", "quoteCurrencyCode", "rateDate");

-- CreateIndex
CREATE INDEX "document_issuerId_type_status_idx" ON "document"("issuerId", "type", "status");

-- CreateIndex
CREATE INDEX "document_issuerId_createdAt_idx" ON "document"("issuerId", "createdAt");

-- CreateIndex
CREATE INDEX "document_clientId_idx" ON "document"("clientId");

-- CreateIndex
CREATE INDEX "document_ownerUserId_idx" ON "document"("ownerUserId");

-- CreateIndex
CREATE INDEX "document_currencyCode_idx" ON "document"("currencyCode");

-- CreateIndex
CREATE INDEX "document_deletedAt_idx" ON "document"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "document_issuerId_type_number_key" ON "document"("issuerId", "type", "number");

-- CreateIndex
CREATE UNIQUE INDEX "document_id_type_key" ON "document"("id", "type");

-- CreateIndex
CREATE INDEX "document_item_documentId_position_idx" ON "document_item"("documentId", "position");

-- CreateIndex
CREATE INDEX "document_item_parentItemId_idx" ON "document_item"("parentItemId");

-- CreateIndex
CREATE INDEX "document_section_documentId_position_idx" ON "document_section"("documentId", "position");

-- CreateIndex
CREATE INDEX "document_section_item_sectionId_position_idx" ON "document_section_item"("sectionId", "position");

-- CreateIndex
CREATE INDEX "document_payment_column_documentId_position_idx" ON "document_payment_column"("documentId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "document_payment_column_documentId_key_key" ON "document_payment_column"("documentId", "key");

-- CreateIndex
CREATE INDEX "document_payment_row_documentId_position_idx" ON "document_payment_row"("documentId", "position");

-- CreateIndex
CREATE INDEX "document_payment_cell_columnId_idx" ON "document_payment_cell"("columnId");

-- CreateIndex
CREATE UNIQUE INDEX "document_payment_cell_rowId_columnId_key" ON "document_payment_cell"("rowId", "columnId");

-- CreateIndex
CREATE UNIQUE INDEX "invoice_cufe_key" ON "invoice"("cufe");

-- CreateIndex
CREATE UNIQUE INDEX "invoice_documentId_type_key" ON "invoice"("documentId", "type");

-- CreateIndex
CREATE INDEX "issuer_defaultCurrencyCode_idx" ON "issuer"("defaultCurrencyCode");

-- CreateIndex
CREATE UNIQUE INDEX "issuer_taxIdType_taxIdNumber_key" ON "issuer"("taxIdType", "taxIdNumber");

-- CreateIndex
CREATE UNIQUE INDEX "numbering_sequence_issuerId_documentType_key" ON "numbering_sequence"("issuerId", "documentType");

-- CreateIndex
CREATE INDEX "client_numbering_sequence_clientId_idx" ON "client_numbering_sequence"("clientId");

-- CreateIndex
CREATE UNIQUE INDEX "client_numbering_sequence_issuerId_clientId_documentType_key" ON "client_numbering_sequence"("issuerId", "clientId", "documentType");

-- CreateIndex
CREATE INDEX "payment_issuerId_paidAt_idx" ON "payment"("issuerId", "paidAt");

-- CreateIndex
CREATE INDEX "payment_clientId_paidAt_idx" ON "payment"("clientId", "paidAt");

-- CreateIndex
CREATE INDEX "payment_supplierId_paidAt_idx" ON "payment"("supplierId", "paidAt");

-- CreateIndex
CREATE INDEX "payment_currencyCode_idx" ON "payment"("currencyCode");

-- CreateIndex
CREATE INDEX "payment_ownerUserId_idx" ON "payment"("ownerUserId");

-- CreateIndex
CREATE INDEX "payment_deletedAt_idx" ON "payment"("deletedAt");

-- CreateIndex
CREATE INDEX "payment_allocation_documentId_idx" ON "payment_allocation"("documentId");

-- CreateIndex
CREATE UNIQUE INDEX "payment_allocation_paymentId_documentId_key" ON "payment_allocation"("paymentId", "documentId");

-- CreateIndex
CREATE UNIQUE INDEX "quote_documentId_type_key" ON "quote"("documentId", "type");

-- CreateIndex
CREATE INDEX "supplier_issuerId_createdAt_idx" ON "supplier"("issuerId", "createdAt");

-- CreateIndex
CREATE INDEX "supplier_ownerUserId_idx" ON "supplier"("ownerUserId");

-- CreateIndex
CREATE INDEX "supplier_deletedAt_idx" ON "supplier"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "supplier_issuerId_taxIdType_taxIdNumber_key" ON "supplier"("issuerId", "taxIdType", "taxIdNumber");

-- AddForeignKey
ALTER TABLE "domain_event" ADD CONSTRAINT "domain_event_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "client" ADD CONSTRAINT "client_issuerId_fkey" FOREIGN KEY ("issuerId") REFERENCES "issuer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "client" ADD CONSTRAINT "client_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "client" ADD CONSTRAINT "client_defaultCurrencyCode_fkey" FOREIGN KEY ("defaultCurrencyCode") REFERENCES "currency"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_account" ADD CONSTRAINT "collection_account_documentId_type_fkey" FOREIGN KEY ("documentId", "type") REFERENCES "document"("id", "type") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exchange_rate" ADD CONSTRAINT "exchange_rate_baseCurrencyCode_fkey" FOREIGN KEY ("baseCurrencyCode") REFERENCES "currency"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exchange_rate" ADD CONSTRAINT "exchange_rate_quoteCurrencyCode_fkey" FOREIGN KEY ("quoteCurrencyCode") REFERENCES "currency"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document" ADD CONSTRAINT "document_issuerId_fkey" FOREIGN KEY ("issuerId") REFERENCES "issuer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document" ADD CONSTRAINT "document_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document" ADD CONSTRAINT "document_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document" ADD CONSTRAINT "document_parentDocumentId_fkey" FOREIGN KEY ("parentDocumentId") REFERENCES "document"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document" ADD CONSTRAINT "document_currencyCode_fkey" FOREIGN KEY ("currencyCode") REFERENCES "currency"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_item" ADD CONSTRAINT "document_item_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_item" ADD CONSTRAINT "document_item_parentItemId_fkey" FOREIGN KEY ("parentItemId") REFERENCES "document_item"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_section" ADD CONSTRAINT "document_section_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_section_item" ADD CONSTRAINT "document_section_item_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "document_section"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_payment_column" ADD CONSTRAINT "document_payment_column_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_payment_row" ADD CONSTRAINT "document_payment_row_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_payment_cell" ADD CONSTRAINT "document_payment_cell_rowId_fkey" FOREIGN KEY ("rowId") REFERENCES "document_payment_row"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_payment_cell" ADD CONSTRAINT "document_payment_cell_columnId_fkey" FOREIGN KEY ("columnId") REFERENCES "document_payment_column"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice" ADD CONSTRAINT "invoice_documentId_type_fkey" FOREIGN KEY ("documentId", "type") REFERENCES "document"("id", "type") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issuer" ADD CONSTRAINT "issuer_defaultCurrencyCode_fkey" FOREIGN KEY ("defaultCurrencyCode") REFERENCES "currency"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "numbering_sequence" ADD CONSTRAINT "numbering_sequence_issuerId_fkey" FOREIGN KEY ("issuerId") REFERENCES "issuer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "client_numbering_sequence" ADD CONSTRAINT "client_numbering_sequence_issuerId_fkey" FOREIGN KEY ("issuerId") REFERENCES "issuer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "client_numbering_sequence" ADD CONSTRAINT "client_numbering_sequence_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment" ADD CONSTRAINT "payment_issuerId_fkey" FOREIGN KEY ("issuerId") REFERENCES "issuer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment" ADD CONSTRAINT "payment_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment" ADD CONSTRAINT "payment_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment" ADD CONSTRAINT "payment_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment" ADD CONSTRAINT "payment_currencyCode_fkey" FOREIGN KEY ("currencyCode") REFERENCES "currency"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_allocation" ADD CONSTRAINT "payment_allocation_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "payment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_allocation" ADD CONSTRAINT "payment_allocation_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "document"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quote" ADD CONSTRAINT "quote_documentId_type_fkey" FOREIGN KEY ("documentId", "type") REFERENCES "document"("id", "type") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier" ADD CONSTRAINT "supplier_issuerId_fkey" FOREIGN KEY ("issuerId") REFERENCES "issuer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier" ADD CONSTRAINT "supplier_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Seed reference data: currency is controlled vocabulary, seeded here (not via
-- a separate seed script) so `prisma migrate deploy` alone produces it on a
-- fresh CI/prod database.
INSERT INTO "currency" ("code", "name", "symbol", "minorUnit") VALUES
  ('COP', 'Peso colombiano', '$', 0),
  ('USD', 'Dólar estadounidense', 'US$', 2);
