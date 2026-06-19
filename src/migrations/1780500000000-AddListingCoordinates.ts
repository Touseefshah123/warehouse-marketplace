import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddListingCoordinates1780500000000
  implements MigrationInterface
{
  name = 'AddListingCoordinates1780500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "listing"
      ADD COLUMN IF NOT EXISTS "latitude" double precision,
      ADD COLUMN IF NOT EXISTS "longitude" double precision
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "listing"
      DROP COLUMN IF EXISTS "longitude",
      DROP COLUMN IF EXISTS "latitude"
    `);
  }
}
