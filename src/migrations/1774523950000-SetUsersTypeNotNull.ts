import { MigrationInterface, QueryRunner } from 'typeorm';

export class SetUsersTypeNotNull1774523950000
  implements MigrationInterface
{
  name = 'SetUsersTypeNotNull1774523950000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
      ALTER COLUMN "type" SET NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
      ALTER COLUMN "type" DROP NOT NULL
    `);
  }
}
