import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddHighTrafficIndexes1777000000000 implements MigrationInterface {
  name = 'AddHighTrafficIndexes1777000000000';

  // CREATE INDEX CONCURRENTLY cannot run inside a transaction.
  transaction = false as const;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS "IDX_users_verifiedById" ON "users" ("verifiedById")`,
    );
    await queryRunner.query(
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS "IDX_business_buyerId" ON "business" ("buyerId")`,
    );
    await queryRunner.query(
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS "IDX_booking_status_createdAt" ON "booking" ("status", "createdAt")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX CONCURRENTLY IF EXISTS "public"."IDX_booking_status_createdAt"`,
    );
    await queryRunner.query(
      `DROP INDEX CONCURRENTLY IF EXISTS "public"."IDX_business_buyerId"`,
    );
    await queryRunner.query(
      `DROP INDEX CONCURRENTLY IF EXISTS "public"."IDX_users_verifiedById"`,
    );
  }
}
