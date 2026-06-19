import { MigrationInterface, QueryRunner } from 'typeorm';

export class CleanupSellerServicesEnum1774617000000
  implements MigrationInterface
{
  name = 'CleanupSellerServicesEnum1774617000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_bc5921c444a93ce8020f2e51e4"`,
    );

    await queryRunner.query(`
      DELETE FROM "seller_services" AS old_row
      USING "seller_services" AS packing_row
      WHERE old_row."sellerId" = packing_row."sellerId"
        AND old_row."service" = 'NAME'
        AND packing_row."service" = 'PACKING'
    `);

    await queryRunner.query(`
      UPDATE "seller_services"
      SET "service" = 'PACKING'
      WHERE "service" = 'NAME'
    `);

    await queryRunner.query(
      `ALTER TYPE "public"."seller_services_service_enum" RENAME TO "seller_services_service_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."seller_services_service_enum" AS ENUM('PACKING', 'INVENTORY')`,
    );
    await queryRunner.query(`
      ALTER TABLE "seller_services"
      ALTER COLUMN "service" TYPE "public"."seller_services_service_enum"
      USING "service"::"text"::"public"."seller_services_service_enum"
    `);
    await queryRunner.query(
      `DROP TYPE "public"."seller_services_service_enum_old"`,
    );

    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_bc5921c444a93ce8020f2e51e4"
      ON "seller_services" ("sellerId", "service")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_bc5921c444a93ce8020f2e51e4"`,
    );

    await queryRunner.query(
      `CREATE TYPE "public"."seller_services_service_enum_old" AS ENUM('NAME', 'PACKING', 'INVENTORY')`,
    );
    await queryRunner.query(`
      ALTER TABLE "seller_services"
      ALTER COLUMN "service" TYPE "public"."seller_services_service_enum_old"
      USING "service"::"text"::"public"."seller_services_service_enum_old"
    `);
    await queryRunner.query(
      `DROP TYPE "public"."seller_services_service_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."seller_services_service_enum_old" RENAME TO "seller_services_service_enum"`,
    );

    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_bc5921c444a93ce8020f2e51e4"
      ON "seller_services" ("sellerId", "service")
    `);
  }
}
