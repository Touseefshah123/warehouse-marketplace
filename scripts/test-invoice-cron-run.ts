/* eslint-disable @typescript-eslint/no-explicit-any */
import 'reflect-metadata';
import dataSource from '../src/config/typeorm.config';
import { InvoiceService } from '../src/modules/payment/services/invoice.service';
import { FlxChargesEntity } from '../src/entities/payments/flx-charges.entity';

async function snapshot(label: string) {
  console.log(`\n── ${label} ──`);
  const invoices = await dataSource.query(`
    SELECT "invoiceNumber", status, "dueDate", "lateFeeCharged", "totalDue", "bookingId"
    FROM invoice
    ORDER BY "createdAt" DESC
    LIMIT 20
  `);
  console.table(invoices);

  const bookings = await dataSource.query(`
    SELECT id, status, "billingState", "missedPaymentsCount", "endDate"
    FROM booking
    ORDER BY "createdAt" DESC
    LIMIT 20
  `);
  console.table(bookings);

  const plans = await dataSource.query(`
    SELECT id, "bookingId", frequency, "nextBillingDate"
    FROM booking_billing_plan
    ORDER BY id ASC
  `);
  console.table(plans);
}

async function runCronWithFlag(parallel: boolean) {
  process.env.ENABLE_PARALLEL_INVOICE_CRON = parallel ? 'true' : 'false';
  const svc = new InvoiceService(dataSource);
  const charges = await dataSource
    .getRepository(FlxChargesEntity)
    .createQueryBuilder('c')
    .getOne();
  if (!charges) throw new Error('no flx_charges row in DB');

  const today = new Date();
  console.log(
    `\n>>> Running cron with ENABLE_PARALLEL_INVOICE_CRON=${parallel} (concurrency=${
      parallel ? 8 : 1
    })`,
  );
  const t0 = Date.now();
  await svc.generateNewInvoices(today, charges);
  await svc.applyLateFees(today, charges);
  console.log(`<<< done in ${Date.now() - t0}ms`);
}

async function main() {
  await dataSource.initialize();

  await snapshot('BEFORE');

  // Run sequential (flag off)
  await runCronWithFlag(false);
  await snapshot('AFTER sequential run');

  // Run parallel (flag on) — second run should be a no-op since the
  // first run already advanced nextBillingDate / set OVERDUE statuses
  await runCronWithFlag(true);
  await snapshot('AFTER parallel run (expected no-op)');

  await dataSource.destroy();
}

main().catch((err) => {
  console.error('FAILED:', err);
  process.exit(1);
});
