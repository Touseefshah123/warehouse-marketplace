import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPerfIndexes1780600000000 implements MigrationInterface {
  name = 'AddPerfIndexes1780600000000';

  // CREATE INDEX CONCURRENTLY cannot run inside a transaction.
  transaction = false as const;

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Booking cron filters: status = 'IN_PROGRESS' AND endDate < now()
    await queryRunner.query(
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS "IDX_booking_status_endDate" ON "booking" ("status", "endDate")`,
    );

    // Seller dashboard / listing list filters: sellerId = ? AND isPublished = ?
    await queryRunner.query(
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS "IDX_listing_sellerId_isPublished" ON "listing" ("sellerId", "isPublished")`,
    );

    // Invoice late-fee cron filters: status = 'PENDING' AND dueDate < now()
    await queryRunner.query(
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS "IDX_invoice_status_dueDate" ON "invoice" ("status", "dueDate")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX CONCURRENTLY IF EXISTS "public"."IDX_invoice_status_dueDate"`,
    );
    await queryRunner.query(
      `DROP INDEX CONCURRENTLY IF EXISTS "public"."IDX_listing_sellerId_isPublished"`,
    );
    await queryRunner.query(
      `DROP INDEX CONCURRENTLY IF EXISTS "public"."IDX_booking_status_endDate"`,
    );
  }
}
