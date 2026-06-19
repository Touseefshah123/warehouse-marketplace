import { MigrationInterface, QueryRunner } from 'typeorm';

export class BillingRefactor1777000000000 implements MigrationInterface {
  name = 'BillingRefactor1777000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ── 1. Rename booking_status_enum values ──────────────────────────────────
    // DB has: PENDING, PAID, IN_PROGRESS, COMPLETED, CANCELLED, REJECTED
    // Entity: INCOMPLETE, UPCOMING, IN_PROGRESS, COMPLETED, CANCELLED, REJECTED
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_enum" RENAME VALUE 'PENDING' TO 'INCOMPLETE'
    `);
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_enum" RENAME VALUE 'PAID' TO 'UPCOMING'
    `);

    // Mirror renames in status-history enums
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_previousstatus_enum"
        RENAME VALUE 'PENDING' TO 'INCOMPLETE'
    `);
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_previousstatus_enum"
        RENAME VALUE 'PAID' TO 'UPCOMING'
    `);
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_newstatus_enum"
        RENAME VALUE 'PENDING' TO 'INCOMPLETE'
    `);
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_newstatus_enum"
        RENAME VALUE 'PAID' TO 'UPCOMING'
    `);

    // ── 2. New enums ──────────────────────────────────────────────────────────
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."billing_frequency_enum" AS ENUM('DAILY', 'WEEKLY', 'MONTHLY');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$
    `);
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."billing_state_enum" AS ENUM('CURRENT', 'LATE', 'PAUSED', 'DEFAULTED');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$
    `);
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."invoice_status_enum" AS ENUM('UPCOMING', 'DUE', 'PAID', 'OVERDUE', 'FAILED');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$
    `);

    // ── 3. booking: add billing columns ──────────────────────────────────────
    await queryRunner.query(`
      ALTER TABLE "booking"
        ADD COLUMN IF NOT EXISTS "billingState"        "public"."billing_state_enum" NOT NULL DEFAULT 'CURRENT',
        ADD COLUMN IF NOT EXISTS "missedPaymentsCount" integer   NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "lastPaymentDate"     TIMESTAMP NULL DEFAULT NULL
    `);

    // ── 4. Rebuild invoice table ──────────────────────────────────────────────
    // Old design had: invoiceNumber, bookingId, paymentId (OneToOne)
    // New design:     full billing cycle fields, paymentId gone
    await queryRunner.query(`ALTER TABLE "invoice" DROP CONSTRAINT IF EXISTS "FK_invoice_paymentId"`);
    await queryRunner.query(`ALTER TABLE "invoice" DROP CONSTRAINT IF EXISTS "FK_invoice_bookingId"`);
    await queryRunner.query(`ALTER TABLE "invoice" DROP CONSTRAINT IF EXISTS "UQ_invoice_paymentId"`);
    await queryRunner.query(`ALTER TABLE "invoice" DROP CONSTRAINT IF EXISTS "UQ_invoice_invoiceNumber"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "invoice"`);

    await queryRunner.query(`
      CREATE TABLE "invoice" (
        "id"                        uuid          NOT NULL DEFAULT uuid_generate_v4(),
        "invoiceNumber"             varchar       NOT NULL,
        "bookingId"                 uuid          NOT NULL,
        "periodStart"               date          NOT NULL,
        "periodEnd"                 date          NOT NULL,
        "dueDate"                   date          NOT NULL,
        "baseAmount"                numeric(10,2) NOT NULL,
        "buyerCommissionAmount"     numeric(10,2) NOT NULL DEFAULT 0,
        "warehouseCommissionAmount" numeric(10,2) NOT NULL DEFAULT 0,
        "lateFeeCharged"            numeric(10,2) NOT NULL DEFAULT 0,
        "totalDue"                  numeric(10,2) NOT NULL,
        "status"                    "public"."invoice_status_enum" NOT NULL DEFAULT 'UPCOMING',
        "paidAt"                    TIMESTAMP     NULL DEFAULT NULL,
        "settledAt"                 TIMESTAMP     NULL DEFAULT NULL,
        "createdAt"                 TIMESTAMP     NOT NULL DEFAULT now(),
        CONSTRAINT "PK_invoice_id"              PRIMARY KEY ("id"),
        CONSTRAINT "UQ_invoice_invoiceNumber"   UNIQUE ("invoiceNumber"),
        CONSTRAINT "UQ_invoice_booking_period"  UNIQUE ("bookingId", "periodStart", "periodEnd")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "invoice"
        ADD CONSTRAINT "FK_invoice_bookingId"
        FOREIGN KEY ("bookingId") REFERENCES "booking"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ── 5. booking_payment: drop bookingId, add invoiceId + paidAt ────────────
    // Old: had bookingId FK (direct to booking)
    // New: linked via invoiceId
    await queryRunner.query(`
      ALTER TABLE "booking_payment"
        DROP CONSTRAINT IF EXISTS "FK_booking_payment_bookingId"
    `);
    await queryRunner.query(`
      ALTER TABLE "booking_payment"
        DROP COLUMN IF EXISTS "bookingId"
    `);
    await queryRunner.query(`
      ALTER TABLE "booking_payment"
        ADD COLUMN IF NOT EXISTS "invoiceId" uuid NULL
    `);
    await queryRunner.query(`
      ALTER TABLE "booking_payment"
        ADD COLUMN IF NOT EXISTS "paidAt" TIMESTAMP NULL DEFAULT NULL
    `);
    await queryRunner.query(`
      ALTER TABLE "booking_payment"
        ADD CONSTRAINT "FK_booking_payment_invoiceId"
        FOREIGN KEY ("invoiceId") REFERENCES "invoice"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ── 6. Create booking_billing_plan ────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "booking_billing_plan" (
        "id"              uuid          NOT NULL DEFAULT uuid_generate_v4(),
        "bookingId"       uuid          NOT NULL,
        "frequency"       "public"."billing_frequency_enum" NOT NULL,
        "nextBillingDate" date          NULL,
        "createdAt"       TIMESTAMP     NOT NULL DEFAULT now(),
        CONSTRAINT "PK_booking_billing_plan"           PRIMARY KEY ("id"),
        CONSTRAINT "UQ_booking_billing_plan_bookingId" UNIQUE ("bookingId")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "booking_billing_plan"
        ADD CONSTRAINT "FK_booking_billing_plan_bookingId"
        FOREIGN KEY ("bookingId") REFERENCES "booking"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ── 7. Create flx_charges ─────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "flx_charges" (
        "id"                      uuid          NOT NULL DEFAULT uuid_generate_v4(),
        "buyerCommissionRate"     numeric(5,4)  NOT NULL,
        "warehouseCommissionRate" numeric(5,4)  NOT NULL,
        "lateFeePerCycle"         numeric(10,2) NOT NULL,
        "graceDays"               integer       NOT NULL,
        "autoCancelAfterMissed"   integer       NOT NULL,
        "paymentDueDays"          integer       NOT NULL DEFAULT 3,
        "updatedBy"               uuid          NULL DEFAULT NULL,
        "updatedAt"               TIMESTAMP     NOT NULL DEFAULT now(),
        CONSTRAINT "PK_flx_charges" PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // ── 7. Drop flx_charges ───────────────────────────────────────────────────
    await queryRunner.query(`DROP TABLE IF EXISTS "flx_charges"`);

    // ── 6. Drop booking_billing_plan ──────────────────────────────────────────
    await queryRunner.query(`
      ALTER TABLE "booking_billing_plan"
        DROP CONSTRAINT IF EXISTS "FK_booking_billing_plan_bookingId"
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS "booking_billing_plan"`);

    // ── 5. Restore booking_payment ────────────────────────────────────────────
    await queryRunner.query(`
      ALTER TABLE "booking_payment"
        DROP CONSTRAINT IF EXISTS "FK_booking_payment_invoiceId"
    `);
    await queryRunner.query(`ALTER TABLE "booking_payment" DROP COLUMN IF EXISTS "paidAt"`);
    await queryRunner.query(`ALTER TABLE "booking_payment" DROP COLUMN IF EXISTS "invoiceId"`);
    await queryRunner.query(`
      ALTER TABLE "booking_payment"
        ADD COLUMN IF NOT EXISTS "bookingId" uuid NULL
    `);
    await queryRunner.query(`
      ALTER TABLE "booking_payment"
        ADD CONSTRAINT "FK_booking_payment_bookingId"
        FOREIGN KEY ("bookingId") REFERENCES "booking"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ── 4. Restore original invoice table ─────────────────────────────────────
    await queryRunner.query(`ALTER TABLE "invoice" DROP CONSTRAINT IF EXISTS "FK_invoice_bookingId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "invoice"`);
    await queryRunner.query(`
      CREATE TABLE "invoice" (
        "id"            uuid    NOT NULL DEFAULT uuid_generate_v4(),
        "invoiceNumber" varchar NOT NULL,
        "bookingId"     uuid    NOT NULL,
        "paymentId"     uuid    NOT NULL,
        "createdAt"     TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_invoice_id"            PRIMARY KEY ("id"),
        CONSTRAINT "UQ_invoice_invoiceNumber" UNIQUE ("invoiceNumber"),
        CONSTRAINT "UQ_invoice_paymentId"     UNIQUE ("paymentId")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "invoice"
        ADD CONSTRAINT "FK_invoice_bookingId"
        FOREIGN KEY ("bookingId") REFERENCES "booking"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "invoice"
        ADD CONSTRAINT "FK_invoice_paymentId"
        FOREIGN KEY ("paymentId") REFERENCES "booking_payment"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ── 3. booking: drop billing columns ─────────────────────────────────────
    await queryRunner.query(`
      ALTER TABLE "booking"
        DROP COLUMN IF EXISTS "lastPaymentDate",
        DROP COLUMN IF EXISTS "missedPaymentsCount",
        DROP COLUMN IF EXISTS "billingState"
    `);

    // ── 2. Drop new enums ─────────────────────────────────────────────────────
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."invoice_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."billing_state_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."billing_frequency_enum"`);

    // ── 1. Restore booking_status_enum values ─────────────────────────────────
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_newstatus_enum"
        RENAME VALUE 'UPCOMING' TO 'PAID'
    `);
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_newstatus_enum"
        RENAME VALUE 'INCOMPLETE' TO 'PENDING'
    `);
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_previousstatus_enum"
        RENAME VALUE 'UPCOMING' TO 'PAID'
    `);
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_previousstatus_enum"
        RENAME VALUE 'INCOMPLETE' TO 'PENDING'
    `);
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_enum" RENAME VALUE 'UPCOMING' TO 'PAID'
    `);
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_enum" RENAME VALUE 'INCOMPLETE' TO 'PENDING'
    `);
  }
}
