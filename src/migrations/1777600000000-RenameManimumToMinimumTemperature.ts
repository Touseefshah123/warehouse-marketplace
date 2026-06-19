import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameManimumToMinimumTemperature1777600000000 implements MigrationInterface {
  name = 'RenameManimumToMinimumTemperature1777600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "listing" RENAME COLUMN "manimumTemperature" TO "minimumTemperature"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "listing" RENAME COLUMN "minimumTemperature" TO "manimumTemperature"`,
    );
  }
}
