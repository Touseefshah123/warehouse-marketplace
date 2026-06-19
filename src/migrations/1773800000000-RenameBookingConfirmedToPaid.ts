import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameBookingConfirmedToPaid1773800000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_enum"
      RENAME VALUE 'CONFIRMED' TO 'PAID'
    `);

    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_previousstatus_enum"
      RENAME VALUE 'CONFIRMED' TO 'PAID'
    `);

    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_newstatus_enum"
      RENAME VALUE 'CONFIRMED' TO 'PAID'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_newstatus_enum"
      RENAME VALUE 'PAID' TO 'CONFIRMED'
    `);

    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_history_previousstatus_enum"
      RENAME VALUE 'PAID' TO 'CONFIRMED'
    `);

    await queryRunner.query(`
      ALTER TYPE "public"."booking_status_enum"
      RENAME VALUE 'PAID' TO 'CONFIRMED'
    `);
  }
}
