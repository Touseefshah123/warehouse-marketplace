import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddInvoiceIndexes1777700000000 implements MigrationInterface {
  name = 'AddInvoiceIndexes1777700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_invoice_bookingId" ON "invoice" ("bookingId")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_invoice_status" ON "invoice" ("status")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_invoice_status_paidAt" ON "invoice" ("status", "paidAt")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_invoice_status_paidAt"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_invoice_status"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_invoice_bookingId"`);
  }
}
