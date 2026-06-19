import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMissingTeamAndSellerIndexes1774523900000
  implements MigrationInterface
{
  name = 'AddMissingTeamAndSellerIndexes1774523900000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_569c7ba60d1fd42947e192a8d0"
      ON "seller_storage_types" ("sellerId", "storageTypeOffered")
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_bc5921c444a93ce8020f2e51e4"
      ON "seller_services" ("sellerId", "service")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_b00fbaf130986e3e2ded9713c2"
      ON "seller_team_member" ("businessId")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_8ee2466b976e62a6451af78d77"
      ON "seller_team_member" ("email")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_2f193f313ff87fce82425b4af5"
      ON "business_team_member" ("businessId")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_1205834f66c7f2d19ade189189"
      ON "business_team_member" ("email")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "public"."IDX_1205834f66c7f2d19ade189189"
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "public"."IDX_2f193f313ff87fce82425b4af5"
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "public"."IDX_8ee2466b976e62a6451af78d77"
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "public"."IDX_b00fbaf130986e3e2ded9713c2"
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "public"."IDX_bc5921c444a93ce8020f2e51e4"
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "public"."IDX_569c7ba60d1fd42947e192a8d0"
    `);
  }
}
