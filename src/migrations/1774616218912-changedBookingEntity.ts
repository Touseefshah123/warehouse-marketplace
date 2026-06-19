import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangedBookingEntity1774616218912
  implements MigrationInterface
{
  name = 'ChangedBookingEntity1774616218912';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."inventory_meta_status_enum" AS ENUM('NORMAL', 'LOW_STOCK', 'EXPIRING', 'EXPIRED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "inventory_meta" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "bookingId" uuid NOT NULL, "inventoryCategory" character varying, "skuReferenceNumber" character varying, "zone" character varying, "rackPosition" character varying, "maxPalletHeight" character varying, "status" "public"."inventory_meta_status_enum" NOT NULL DEFAULT 'NORMAL', "lastInventoryUpdate" TIMESTAMP NOT NULL DEFAULT now(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_2f0f593c5baefac2598a4cde1f6" PRIMARY KEY ("id"), CONSTRAINT "UQ_inventory_meta_bookingId" UNIQUE ("bookingId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_inventory_meta_status" ON "inventory_meta" ("status") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_inventory_meta_bookingId" ON "inventory_meta" ("bookingId") `,
    );
    await queryRunner.query(
      `INSERT INTO "inventory_meta" ("bookingId", "inventoryCategory", "skuReferenceNumber")
       SELECT "id", "inventoryCategory", "skuReferenceNumber"
       FROM "booking"
       WHERE "inventoryCategory" IS NOT NULL OR "skuReferenceNumber" IS NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventory_meta" ADD CONSTRAINT "FK_5fb214586ec2ba9e58d7538450b" FOREIGN KEY ("bookingId") REFERENCES "booking"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "inventoryCategory"`);
    await queryRunner.query(
      `ALTER TABLE "booking" DROP COLUMN "skuReferenceNumber"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "booking" ADD "skuReferenceNumber" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "booking" ADD "inventoryCategory" character varying NOT NULL DEFAULT ''`,
    );
    await queryRunner.query(
      `UPDATE "booking" b
       SET "inventoryCategory" = COALESCE(i."inventoryCategory", ''),
           "skuReferenceNumber" = i."skuReferenceNumber"
       FROM "inventory_meta" i
       WHERE i."bookingId" = b."id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "booking" ALTER COLUMN "inventoryCategory" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventory_meta" DROP CONSTRAINT "FK_5fb214586ec2ba9e58d7538450b"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_inventory_meta_bookingId"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_inventory_meta_status"`);
    await queryRunner.query(`DROP TABLE "inventory_meta"`);
    await queryRunner.query(`DROP TYPE "public"."inventory_meta_status_enum"`);
  }
}
