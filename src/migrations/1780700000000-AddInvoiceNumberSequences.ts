import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddInvoiceNumberSequences1780700000000 implements MigrationInterface {
  name = 'AddInvoiceNumberSequences1780700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Atomic, race-free invoice numbering via per-year Postgres SEQUENCEs.
    // Replaces the previous SELECT MAX(seq)+1 pattern, which has a TOCTOU race
    // when two transactions concurrently insert invoices for the same year.
    //
    // Trade-off: sequences are non-transactional, so a rolled-back insert
    // consumes a number, leaving a gap in INV-YYYY-NNNN. The previous code
    // could already produce gaps (failed insert after MAX read), so this is
    // not a regression. Numbers remain monotonic per year.
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION next_invoice_number(p_year int)
      RETURNS text
      LANGUAGE plpgsql
      AS $$
      DECLARE
        seq_name text := 'invoice_seq_' || p_year::text;
        next_val bigint;
        start_val bigint;
      BEGIN
        BEGIN
          EXECUTE format('SELECT nextval(%L)', seq_name) INTO next_val;
        EXCEPTION WHEN undefined_table THEN
          SELECT COALESCE(MAX(CAST(SPLIT_PART("invoiceNumber", '-', 3) AS INTEGER)), 0) + 1
            INTO start_val
            FROM invoice
            WHERE "invoiceNumber" LIKE 'INV-' || p_year::text || '-%';
          EXECUTE format('CREATE SEQUENCE IF NOT EXISTS %I START WITH %s', seq_name, start_val);
          EXECUTE format('SELECT nextval(%L)', seq_name) INTO next_val;
        END;
        RETURN 'INV-' || p_year::text || '-' || lpad(next_val::text, 4, '0');
      END;
      $$;
    `);

    // Bootstrap: pre-create sequences for every year already present in the
    // invoice table, starting from MAX(seq)+1 so we don't collide with
    // existing numbers. New years are handled lazily by the function above.
    await queryRunner.query(`
      DO $$
      DECLARE
        rec record;
        seq_name text;
      BEGIN
        FOR rec IN
          SELECT
            CAST(SPLIT_PART("invoiceNumber", '-', 2) AS INTEGER) AS yr,
            MAX(CAST(SPLIT_PART("invoiceNumber", '-', 3) AS INTEGER)) + 1 AS next_seq
          FROM invoice
          WHERE "invoiceNumber" LIKE 'INV-%-%'
       AND SPLIT_PART("invoiceNumber", '-', 2) ~ '^[0-9]+$'
        AND SPLIT_PART("invoiceNumber", '-', 3) ~ '^[0-9]+$'
      GROUP BY SPLIT_PART("invoiceNumber", '-', 2)
        LOOP
          seq_name := 'invoice_seq_' || rec.yr::text;
          EXECUTE format('CREATE SEQUENCE IF NOT EXISTS %I START WITH %s', seq_name, rec.next_seq);
        END LOOP;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP FUNCTION IF EXISTS next_invoice_number(int)`);
    await queryRunner.query(`
      DO $$
      DECLARE
        s text;
      BEGIN
        FOR s IN
          SELECT sequence_name
          FROM information_schema.sequences
          WHERE sequence_name LIKE 'invoice_seq_%'
        LOOP
          EXECUTE 'DROP SEQUENCE IF EXISTS ' || quote_ident(s);
        END LOOP;
      END $$;
    `);
  }
}
