import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterBookingPriceBreakdownDurationMonthsToDecimal1776000000000
  implements MigrationInterface
{
  name =
    'AlterBookingPriceBreakdownDurationMonthsToDecimal1776000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "booking_price_breakdown"
      ALTER COLUMN "durationMonths" TYPE numeric(10,4)
      USING "durationMonths"::numeric(10,4)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "booking_price_breakdown"
      ALTER COLUMN "durationMonths" TYPE integer
      USING ROUND("durationMonths")::integer
    `);
  }
}
