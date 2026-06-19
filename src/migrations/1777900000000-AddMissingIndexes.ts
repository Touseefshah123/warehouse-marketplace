import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMissingIndexes1777900000000 implements MigrationInterface {
  name = 'AddMissingIndexes1777900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // booking
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_booking_billingState" ON "booking" ("billingState")`,
    );

    // booking_price_breakdown
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_price_breakdown_bookingId" ON "booking_price_breakdown" ("bookingId")`,
    );

    // booking_payment
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_booking_payment_invoiceId" ON "booking_payment" ("invoiceId")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_booking_payment_paymentStatus" ON "booking_payment" ("paymentStatus")`,
    );

    // invoice
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_invoice_dueDate" ON "invoice" ("dueDate")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_invoice_settledAt" ON "invoice" ("settledAt")`,
    );

    // listing_image
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_listing_image_listingId" ON "listing_image" ("listingId")`,
    );

    // seller
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_seller_ownerId" ON "seller" ("ownerId")`,
    );

    // buyer
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_buyer_ownerId" ON "buyer" ("ownerId")`,
    );

    // buyer_storage_type_preferences
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_buyer_storage_prefs_buyerId" ON "buyer_storage_type_preferences" ("buyerId")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_buyer_storage_prefs_buyerId"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_buyer_ownerId"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_seller_ownerId"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_listing_image_listingId"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_invoice_settledAt"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_invoice_dueDate"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_booking_payment_paymentStatus"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_booking_payment_invoiceId"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_price_breakdown_bookingId"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_booking_billingState"`);
  }
}
