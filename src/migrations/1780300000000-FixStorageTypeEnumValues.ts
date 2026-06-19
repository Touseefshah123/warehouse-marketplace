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

export class FixStorageTypeEnumValues1780300000000 implements MigrationInterface {
  name = 'FixStorageTypeEnumValues1780300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const enumType of ENUM_TYPES) {
      const hasDryAmbient = await enumValueExists(queryRunner, enumType, 'DRY_AMBIENT');
      const hasDry = await enumValueExists(queryRunner, enumType, 'DRY');

      if (hasDryAmbient && !hasDry) {
        await queryRunner.query(
          `ALTER TYPE "public"."${enumType}" RENAME VALUE 'DRY_AMBIENT' TO 'DRY'`,
        );
      }

      const hasAirConditioned = await enumValueExists(queryRunner, enumType, 'AIR_CONDITIONED');
      const hasAc = await enumValueExists(queryRunner, enumType, 'AC');

      if (hasAirConditioned && !hasAc) {
        await queryRunner.query(
          `ALTER TYPE "public"."${enumType}" RENAME VALUE 'AIR_CONDITIONED' TO 'AC'`,
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const enumType of ENUM_TYPES) {
      const hasDryAmbient = await enumValueExists(queryRunner, enumType, 'DRY_AMBIENT');
      const hasDry = await enumValueExists(queryRunner, enumType, 'DRY');

      if (hasDry && !hasDryAmbient) {
        await queryRunner.query(
          `ALTER TYPE "public"."${enumType}" RENAME VALUE 'DRY' TO 'DRY_AMBIENT'`,
        );
      }

      const hasAirConditioned = await enumValueExists(queryRunner, enumType, 'AIR_CONDITIONED');
      const hasAc = await enumValueExists(queryRunner, enumType, 'AC');

      if (hasAc && !hasAirConditioned) {
        await queryRunner.query(
          `ALTER TYPE "public"."${enumType}" RENAME VALUE 'AC' TO 'AIR_CONDITIONED'`,
        );
      }
    }
  }
}
