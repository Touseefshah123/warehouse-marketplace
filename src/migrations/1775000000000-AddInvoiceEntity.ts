import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddInvoiceEntity1775000000000 implements MigrationInterface {
  name = 'AddInvoiceEntity1775000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "invoice" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "invoiceNumber" character varying NOT NULL,
        "bookingId" uuid NOT NULL,
        "paymentId" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_invoice_invoiceNumber" UNIQUE ("invoiceNumber"),
        CONSTRAINT "UQ_invoice_paymentId" UNIQUE ("paymentId"),
        CONSTRAINT "PK_invoice_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "invoice"
      ADD CONSTRAINT "FK_invoice_bookingId"
      FOREIGN KEY ("bookingId")
      REFERENCES "booking"("id")
      ON DELETE NO ACTION
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "invoice"
      ADD CONSTRAINT "FK_invoice_paymentId"
      FOREIGN KEY ("paymentId")
      REFERENCES "booking_payment"("id")
      ON DELETE NO ACTION
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "invoice"
      DROP CONSTRAINT "FK_invoice_paymentId"
    `);

    await queryRunner.query(`
      ALTER TABLE "invoice"
      DROP CONSTRAINT "FK_invoice_bookingId"
    `);

    await queryRunner.query(`
      DROP TABLE "invoice"
    `);
  }
}
