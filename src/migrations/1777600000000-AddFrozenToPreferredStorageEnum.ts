import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFrozenToPreferredStorageEnum1777600000000 implements MigrationInterface {
  name = 'AddFrozenToPreferredStorageEnum1777600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."listing_storagetype_enum" ADD VALUE IF NOT EXISTS 'FROZEN'`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."seller_storage_types_storagetypeoffered_enum" ADD VALUE IF NOT EXISTS 'FROZEN'`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."booking_storagetype_enum" ADD VALUE IF NOT EXISTS 'FROZEN'`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."buyer_storage_type_preferences_preferredtype_enum" ADD VALUE IF NOT EXISTS 'FROZEN'`,
    );
  }

  public async down(_queryRunner: QueryRunner): Promise<void> {
    // PostgreSQL does not support removing enum values; no-op
  }
}
