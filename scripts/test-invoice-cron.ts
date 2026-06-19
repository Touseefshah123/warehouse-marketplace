/* eslint-disable @typescript-eslint/no-explicit-any */
import 'reflect-metadata';
import dataSource from '../src/config/typeorm.config';

async function step(name: string, fn: () => Promise<void>) {
  process.stdout.write(`▶ ${name}... `);
  try {
    await fn();
    console.log('OK');
  } catch (err: any) {
    console.log('FAIL');
    console.error(`  ${err.message}`);
    throw err;
  }
}

async function main() {
  await dataSource.initialize();
  console.log('Connected to', process.env.DATABASE_URL);
  console.log('');

  // ─── Phase 1 — verify migrations applied ────────────────────────────────

  await step('next_invoice_number function exists', async () => {
    const r = await dataSource.query(
      `SELECT proname FROM pg_proc WHERE proname = 'next_invoice_number'`,
    );
    if (r.length === 0) throw new Error('function not found');
  });

  await step('IDX_booking_status_endDate exists', async () => {
    const r = await dataSource.query(
      `SELECT indexname FROM pg_indexes WHERE indexname = 'IDX_booking_status_endDate'`,
    );
    if (r.length === 0) throw new Error('index not found');
  });

  await step('IDX_listing_sellerId_isPublished exists', async () => {
    const r = await dataSource.query(
      `SELECT indexname FROM pg_indexes WHERE indexname = 'IDX_listing_sellerId_isPublished'`,
    );
    if (r.length === 0) throw new Error('index not found');
  });

  await step('IDX_invoice_status_dueDate exists', async () => {
    const r = await dataSource.query(
      `SELECT indexname FROM pg_indexes WHERE indexname = 'IDX_invoice_status_dueDate'`,
    );
    if (r.length === 0) throw new Error('index not found');
  });

  // ─── Phase 2 — exercise next_invoice_number ─────────────────────────────

  await step('next_invoice_number(2099) returns INV-2099-0001', async () => {
    const r = await dataSource.query(`SELECT next_invoice_number(2099) AS n`);
    if (r[0].n !== 'INV-2099-0001')
      throw new Error(`got ${r[0].n}, expected INV-2099-0001`);
  });

  await step('next_invoice_number(2099) is monotonic (0002)', async () => {
    const r = await dataSource.query(`SELECT next_invoice_number(2099) AS n`);
    if (r[0].n !== 'INV-2099-0002')
      throw new Error(`got ${r[0].n}, expected INV-2099-0002`);
  });

  await step('100 concurrent calls produce 100 distinct numbers', async () => {
    const calls = Array.from({ length: 100 }, () =>
      dataSource.query(`SELECT next_invoice_number(2098) AS n`),
    );
    const results = await Promise.all(calls);
    const numbers = results.map((r) => r[0].n);
    const unique = new Set(numbers);
    if (unique.size !== 100)
      throw new Error(`got ${unique.size} distinct, expected 100`);
  });

  await step('cleanup test sequences', async () => {
    await dataSource.query(`DROP SEQUENCE IF EXISTS invoice_seq_2099`);
    await dataSource.query(`DROP SEQUENCE IF EXISTS invoice_seq_2098`);
  });

  // ─── Phase 3 — inspect existing data ────────────────────────────────────

  console.log('');
  console.log('─── DB state ───');
  const counts = await dataSource.query(`
    SELECT
      (SELECT COUNT(*) FROM flx_charges)::int AS charges,
      (SELECT COUNT(*) FROM booking)::int AS bookings,
      (SELECT COUNT(*) FROM booking_billing_plan)::int AS plans,
      (SELECT COUNT(*) FROM invoice)::int AS invoices,
      (SELECT COUNT(*) FROM listing)::int AS listings,
      (SELECT COUNT(*) FROM buyer)::int AS buyers,
      (SELECT COUNT(*) FROM seller)::int AS sellers
  `);
  console.table(counts[0]);

  await dataSource.destroy();
}

main().catch((err) => {
  console.error('\nTEST FAILED:', err.message);
  process.exit(1);
});
