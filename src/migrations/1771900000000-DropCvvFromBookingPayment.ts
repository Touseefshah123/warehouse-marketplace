import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropCvvFromBookingPayment1771900000000
  implements MigrationInterface
{
  name = 'DropCvvFromBookingPayment1771900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "booking_payment" DROP COLUMN IF EXISTS "cvv"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "booking_payment" ADD COLUMN "cvv" character varying NOT NULL DEFAULT ''`,
    );
  }
}
