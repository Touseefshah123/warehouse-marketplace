import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddInventoryMetaColumns1774800000000 implements MigrationInterface {
  name = 'AddInventoryMetaColumns1774800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop unique constraint if exists
    await queryRunner.query(`
      DO $$ BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'UQ_inventory_meta_bookingId'
          AND table_name = 'inventory_meta'
        ) THEN
          ALTER TABLE "inventory_meta" DROP CONSTRAINT "UQ_inventory_meta_bookingId";
        END IF;
      END $$;
    `);

    // Add columns if not exist
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inventory_meta' AND column_name = 'referenceNumber') THEN
          ALTER TABLE "inventory_meta" ADD "referenceNumber" character varying DEFAULT NULL;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inventory_meta' AND column_name = 'quantity') THEN
          ALTER TABLE "inventory_meta" ADD "quantity" integer DEFAULT NULL;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inventory_meta' AND column_name = 'batchNumber') THEN
          ALTER TABLE "inventory_meta" ADD "batchNumber" character varying DEFAULT NULL;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inventory_meta' AND column_name = 'expiryDate') THEN
          ALTER TABLE "inventory_meta" ADD "expiryDate" date DEFAULT NULL;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inventory_meta' AND column_name = 'specialHandling') THEN
          ALTER TABLE "inventory_meta" ADD "specialHandling" character varying DEFAULT NULL;
        END IF;
      END $$;
    `);

    // Create enums if not exist
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'inventory_meta_handlingstatus_enum') THEN
          CREATE TYPE "public"."inventory_meta_handlingstatus_enum" AS ENUM('DISPATCHED', 'RECEIVED');
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'inventory_meta_handlingtype_enum') THEN
          CREATE TYPE "public"."inventory_meta_handlingtype_enum" AS ENUM('INBOUND', 'OUTBOUND');
        END IF;
      END $$;
    `);

    // Add enum columns if not exist
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inventory_meta' AND column_name = 'handlingStatus') THEN
          ALTER TABLE "inventory_meta" ADD "handlingStatus" "public"."inventory_meta_handlingstatus_enum" DEFAULT NULL;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inventory_meta' AND column_name = 'handlingType') THEN
          ALTER TABLE "inventory_meta" ADD "handlingType" "public"."inventory_meta_handlingtype_enum" DEFAULT NULL;
        END IF;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "inventory_meta" DROP COLUMN IF EXISTS "handlingType"`);
    await queryRunner.query(`ALTER TABLE "inventory_meta" DROP COLUMN IF EXISTS "handlingStatus"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."inventory_meta_handlingtype_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."inventory_meta_handlingstatus_enum"`);
    await queryRunner.query(`ALTER TABLE "inventory_meta" DROP COLUMN IF EXISTS "specialHandling"`);
    await queryRunner.query(`ALTER TABLE "inventory_meta" DROP COLUMN IF EXISTS "expiryDate"`);
    await queryRunner.query(`ALTER TABLE "inventory_meta" DROP COLUMN IF EXISTS "batchNumber"`);
    await queryRunner.query(`ALTER TABLE "inventory_meta" DROP COLUMN IF EXISTS "quantity"`);
    await queryRunner.query(`ALTER TABLE "inventory_meta" DROP COLUMN IF EXISTS "referenceNumber"`);

    // Restore unique constraint if not exists
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'UQ_inventory_meta_bookingId'
          AND table_name = 'inventory_meta'
        ) THEN
          ALTER TABLE "inventory_meta" ADD CONSTRAINT "UQ_inventory_meta_bookingId" UNIQUE ("bookingId");
        END IF;
      END $$;
    `);
  }
}
