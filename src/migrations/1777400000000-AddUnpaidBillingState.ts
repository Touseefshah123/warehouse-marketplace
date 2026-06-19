import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUnpaidBillingState1777400000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // ADD VALUE cannot be used in the same transaction — commit first
    await queryRunner.query(`COMMIT`);
    await queryRunner.query(`
      ALTER TYPE billing_state_enum ADD VALUE IF NOT EXISTS 'UNPAID'
    `);
    await queryRunner.query(`BEGIN`);

    await queryRunner.query(`
      ALTER TABLE booking
        ALTER COLUMN "billingState" SET DEFAULT 'UNPAID'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE booking
        ALTER COLUMN "billingState" SET DEFAULT 'CURRENT'
    `);
  }
}
