import { MigrationInterface, QueryRunner } from 'typeorm';

const ENUM_TYPES = [
  'listing_storagetype_enum',
  'seller_storage_types_storagetypeoffered_enum',
  'booking_storagetype_enum',
  'buyer_storage_type_preferences_preferredtype_enum',
];

async function enumValueExists(
  queryRunner: QueryRunner,
  enumType: string,
  value: string,
): Promise<boolean> {
  const result = await queryRunner.query(
    `
      SELECT 1
      FROM pg_enum e
      JOIN pg_type t ON t.oid = e.enumtypid
      JOIN pg_namespace n ON n.oid = t.typnamespace
      WHERE n.nspname = 'public'
        AND t.typname = $1
        AND e.enumlabel = $2
    `,
    [enumType, value],
  );

  return result.length > 0;
}

export class UpdateStorageTypeEnum1780000000000 implements MigrationInterface {
  name = 'UpdateStorageTypeEnum1780000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const enumType of ENUM_TYPES) {
      const hasCold = await enumValueExists(queryRunner, enumType, 'COLD');
      const hasCool = await enumValueExists(queryRunner, enumType, 'COOL');

      // COLD -> COOL. Skip when the database was already updated manually.
      if (hasCold && !hasCool) {
        await queryRunner.query(
          `ALTER TYPE "public"."${enumType}" RENAME VALUE 'COLD' TO 'COOL'`,
        );
      }

      // DRY stays as 'DRY'. Add 'AC' for AIR_CONDITIONED.
      await queryRunner.query(
        `ALTER TYPE "public"."${enumType}" ADD VALUE IF NOT EXISTS 'AC'`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const enumType of ENUM_TYPES) {
      const hasCold = await enumValueExists(queryRunner, enumType, 'COLD');
      const hasCool = await enumValueExists(queryRunner, enumType, 'COOL');

      if (hasCool && !hasCold) {
        await queryRunner.query(
          `ALTER TYPE "public"."${enumType}" RENAME VALUE 'COOL' TO 'COLD'`,
        );
      }

      // PostgreSQL does not support removing enum values; AC cannot be rolled back.
    }
  }
}
