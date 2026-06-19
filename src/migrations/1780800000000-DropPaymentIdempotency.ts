import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropPaymentIdempotency1780800000000 implements MigrationInterface {
  name = 'DropPaymentIdempotency1780800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP TABLE IF EXISTS "payment_idempotency"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "payment_idempotency" (
        "key" character varying(200) NOT NULL,
        "userId" uuid NOT NULL,
        "bookingId" uuid NOT NULL,
        "response" jsonb NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_payment_idempotency" PRIMARY KEY ("key")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_payment_idempotency_userId_bookingId" ON "payment_idempotency" ("userId", "bookingId")`,
    );
  }
}
