import { MigrationInterface, QueryRunner } from 'typeorm';

export class CommissionRateToDecimal521777300000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE flx_charges
        ALTER COLUMN "buyerCommissionRate"     TYPE numeric(5,2),
        ALTER COLUMN "warehouseCommissionRate" TYPE numeric(5,2)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE flx_charges
        ALTER COLUMN "buyerCommissionRate"     TYPE numeric(5,4),
        ALTER COLUMN "warehouseCommissionRate" TYPE numeric(5,4)
    `);
  }
}
