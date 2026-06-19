import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBookingExtension1774523829951
  implements MigrationInterface
{
  name = 'AddBookingExtension1774523829951';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "public"."booking_extension_status_enum" AS ENUM(
        'PENDING_PAYMENT',
        'PAID',
        'CONFIRMED',
        'REJECTED',
        'CANCELLED'
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "booking_extension" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "bookingId" uuid NOT NULL,
        "oldEndDate" date NOT NULL,
        "newEndDate" date NOT NULL,
        "extraDays" integer NOT NULL,
        "extensionCost" numeric(10,2) NOT NULL,
        "status" "public"."booking_extension_status_enum" NOT NULL DEFAULT 'PENDING_PAYMENT',
        "requestedBy" uuid,
        "notes" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_f796743ca8c0c971f7d95163654" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_booking_extension_status"
      ON "booking_extension" ("status")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_booking_extension_bookingId"
      ON "booking_extension" ("bookingId")
    `);

    await queryRunner.query(`
      ALTER TABLE "booking_extension"
      ADD CONSTRAINT "FK_df4ffad3fe426c959f76c01b806"
      FOREIGN KEY ("bookingId")
      REFERENCES "booking"("id")
      ON DELETE NO ACTION
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "booking_extension"
      ADD CONSTRAINT "FK_c567ecdfc7f4b35ebffd61443cc"
      FOREIGN KEY ("requestedBy")
      REFERENCES "users"("id")
      ON DELETE NO ACTION
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "booking_extension"
      DROP CONSTRAINT "FK_c567ecdfc7f4b35ebffd61443cc"
    `);

    await queryRunner.query(`
      ALTER TABLE "booking_extension"
      DROP CONSTRAINT "FK_df4ffad3fe426c959f76c01b806"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."IDX_booking_extension_bookingId"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."IDX_booking_extension_status"
    `);

    await queryRunner.query(`
      DROP TABLE "booking_extension"
    `);

    await queryRunner.query(`
      DROP TYPE "public"."booking_extension_status_enum"
    `);
  }
}
