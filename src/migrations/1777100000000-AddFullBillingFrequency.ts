import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFullBillingFrequency1777100000000 implements MigrationInterface {
  name = 'AddFullBillingFrequency1777100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TYPE "public"."billing_frequency_enum" ADD VALUE IF NOT EXISTS 'FULL'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Postgres cannot remove an enum value directly.
    // Recreate the type without FULL and migrate any rows first.
    await queryRunner.query(`
      UPDATE "booking_billing_plan" SET "frequency" = 'MONTHLY' WHERE "frequency" = 'FULL'
    `);
    await queryRunner.query(`
      ALTER TYPE "public"."billing_frequency_enum"
        RENAME TO "billing_frequency_enum_old"
    `);
    await queryRunner.query(`
      CREATE TYPE "public"."billing_frequency_enum" AS ENUM('DAILY', 'WEEKLY', 'MONTHLY')
    `);
    await queryRunner.query(`
      ALTER TABLE "booking_billing_plan"
        ALTER COLUMN "frequency" TYPE "public"."billing_frequency_enum"
        USING "frequency"::text::"public"."billing_frequency_enum"
    `);
    await queryRunner.query(`DROP TYPE "public"."billing_frequency_enum_old"`);
  }
}
