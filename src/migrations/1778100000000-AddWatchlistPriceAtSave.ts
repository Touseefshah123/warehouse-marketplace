import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddWatchlistPriceAtSave1778100000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "watchlist" ADD COLUMN IF NOT EXISTS "priceAtSave" numeric(10,2) NOT NULL DEFAULT 0`,
    );
    await queryRunner.query(
      `ALTER TABLE "watchlist" ADD COLUMN IF NOT EXISTS "availableAtSave" boolean NOT NULL DEFAULT true`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "watchlist" DROP COLUMN IF EXISTS "availableAtSave"`,
    );
    await queryRunner.query(
      `ALTER TABLE "watchlist" DROP COLUMN IF EXISTS "priceAtSave"`,
    );
  }
}
