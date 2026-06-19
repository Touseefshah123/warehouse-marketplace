/* eslint-disable @typescript-eslint/no-explicit-any */
import 'reflect-metadata';
import dataSource from '../src/config/typeorm.config';

async function main() {
  await dataSource.initialize();

  console.log('── Invoices ──');
  const invoices = await dataSource.query(`
    SELECT "invoiceNumber", status, "periodStart", "dueDate",
           "baseAmount", "totalDue", "bookingId"
    FROM invoice
    ORDER BY "invoiceNumber" ASC
  `);
  console.table(invoices);

  console.log('── Billing plans ──');
  const plans = await dataSource.query(`
    SELECT "bookingId", frequency, "nextBillingDate"
    FROM booking_billing_plan
    ORDER BY "nextBillingDate" NULLS LAST
  `);
  console.table(plans);

  console.log('── Active sequences ──');
  const seqs = await dataSource.query(`
    SELECT sequence_name, last_value
    FROM information_schema.sequences s
    LEFT JOIN pg_sequences ps ON ps.sequencename = s.sequence_name
    WHERE sequence_name LIKE 'invoice_seq_%'
  `);
  console.table(seqs);

  await dataSource.destroy();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
