import { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeUsersTypeNullable1774700000000
  implements MigrationInterface
{
  name = 'MakeUsersTypeNullable1774700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "users" ALTER COLUMN "type" DROP NOT NULL',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "users" SET "type" = 'SAUDI_CITIZEN' WHERE "type" IS NULL`,
    );
    await queryRunner.query(
      'ALTER TABLE "users" ALTER COLUMN "type" SET NOT NULL',
    );
  }
}
