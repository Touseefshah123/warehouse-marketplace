import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDiscountFieldsAndBreakdownAmount1774900000000
  implements MigrationInterface
{
  name = 'AddDiscountFieldsAndBreakdownAmount1774900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ── listing: drop renamed columns ────────────────────────────────────────
    await queryRunner.query(`
      DO $$ BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'listing' AND column_name = 'volumeDiscounts') THEN
          ALTER TABLE "listing" DROP COLUMN "volumeDiscounts";
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'listing' AND column_name = 'longTermDiscounts') THEN
          ALTER TABLE "listing" DROP COLUMN "longTermDiscounts";
        END IF;
      END $$;
    `);

    // ── listing: add new discount columns ────────────────────────────────────
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'listing' AND column_name = 'minimumVolumeDiscount') THEN
          ALTER TABLE "listing" ADD "minimumVolumeDiscount" integer DEFAULT NULL;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'listing' AND column_name = 'volumeDiscountsPercentage') THEN
          ALTER TABLE "listing" ADD "volumeDiscountsPercentage" integer DEFAULT NULL;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'listing' AND column_name = 'maximumDurationDiscount') THEN
          ALTER TABLE "listing" ADD "maximumDurationDiscount" integer DEFAULT NULL;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'listing' AND column_name = 'longTermDiscountsPercentage') THEN
          ALTER TABLE "listing" ADD "longTermDiscountsPercentage" integer DEFAULT NULL;
        END IF;
      END $$;
    `);

    // ── booking_price_breakdown: add discountAmount ───────────────────────────
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'booking_price_breakdown' AND column_name = 'discountAmount') THEN
          ALTER TABLE "booking_price_breakdown" ADD "discountAmount" numeric(10,2) NOT NULL DEFAULT 0;
        END IF;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // ── booking_price_breakdown ───────────────────────────────────────────────
    await queryRunner.query(
      `ALTER TABLE "booking_price_breakdown" DROP COLUMN IF EXISTS "discountAmount"`,
    );

    // ── listing: remove new columns ───────────────────────────────────────────
    await queryRunner.query(
      `ALTER TABLE "listing" DROP COLUMN IF EXISTS "longTermDiscountsPercentage"`,
    );
    await queryRunner.query(
      `ALTER TABLE "listing" DROP COLUMN IF EXISTS "maximumDurationDiscount"`,
    );
    await queryRunner.query(
      `ALTER TABLE "listing" DROP COLUMN IF EXISTS "volumeDiscountsPercentage"`,
    );
    await queryRunner.query(
      `ALTER TABLE "listing" DROP COLUMN IF EXISTS "minimumVolumeDiscount"`,
    );

    // ── listing: restore old columns ──────────────────────────────────────────
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'listing' AND column_name = 'volumeDiscounts') THEN
          ALTER TABLE "listing" ADD "volumeDiscounts" integer DEFAULT NULL;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'listing' AND column_name = 'longTermDiscounts') THEN
          ALTER TABLE "listing" ADD "longTermDiscounts" integer DEFAULT NULL;
        END IF;
      END $$;
    `);
  }
}
