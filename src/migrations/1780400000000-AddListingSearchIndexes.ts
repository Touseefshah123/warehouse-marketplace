// WARNING: These indexes use PostgreSQL-specific features (GIN trigram, partial WHERE clause)
// that cannot be represented as TypeORM @Index decorators on the entity.
// If the project ever switches to synchronize:true or runs migration:generate,
// these indexes will NOT be recreated on a fresh database and may appear as
// DROP INDEX statements in generated diffs. Re-run this migration manually on any new DB.
import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddListingSearchIndexes1780400000000 implements MigrationInterface {
  name = 'AddListingSearchIndexes1780400000000';
  // CONCURRENTLY cannot run inside a transaction — disable TypeORM's auto-wrapping.
  // IF NOT EXISTS on every statement makes partial-failure re-runs safe.
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);

    // Trigram GIN index — enables ILIKE '%term%' to use an index instead of a full scan
    await queryRunner.query(`
      CREATE INDEX CONCURRENTLY IF NOT EXISTS "IDX_listing_location_trgm"
      ON listing USING GIN (location gin_trgm_ops)
    `);

    // Partial index for dates-only queries (no storageType filter).
    // B-tree composite indexes require the leftmost column to be present —
    // the storageType index below cannot serve queries that omit storageType.
    // This index handles: isPublished=true + startDate/endDate only.
    await queryRunner.query(`
      CREATE INDEX CONCURRENTLY IF NOT EXISTS "IDX_listing_published_dates_partial"
      ON listing ("availabilityStartDate", "availabilityEndDate")
      WHERE "isPublished" = true
    `);

    // Partial composite index for storageType + dates queries.
    // storageType first (equality before range) — planner seeks to one storage
    // bucket then narrows by date range within it.
    // Cannot serve dates-only queries (hence the index above).
    await queryRunner.query(`
      CREATE INDEX CONCURRENTLY IF NOT EXISTS "IDX_listing_published_storagetype_dates"
      ON listing ("storageType", "availabilityStartDate", "availabilityEndDate")
      WHERE "isPublished" = true
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_listing_published_storagetype_dates"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_listing_published_dates_partial"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_listing_location_trgm"`);
  }
}
