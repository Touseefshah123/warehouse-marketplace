import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePaymentIdempotency1777000000001
  implements MigrationInterface
{
  name = 'CreatePaymentIdempotency1777000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "payment_idempotency" (
        "key" VARCHAR(200) PRIMARY KEY,
        "userId" UUID NOT NULL,
        "bookingId" UUID NOT NULL,
        "response" JSONB NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_payment_idempotency_userId_bookingId"
      ON "payment_idempotency" ("userId", "bookingId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_payment_idempotency_userId_bookingId"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "payment_idempotency"`);
  }
}
