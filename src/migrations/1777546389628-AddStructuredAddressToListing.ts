import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStructuredAddressToListing1777546389628 implements MigrationInterface {
    name = 'AddStructuredAddressToListing1777546389628'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "listing" ADD COLUMN IF NOT EXISTS "name" character varying`);
        await queryRunner.query(`ALTER TABLE "listing" ADD COLUMN IF NOT EXISTS "streetAddress" character varying`);
        await queryRunner.query(`ALTER TABLE "listing" ADD COLUMN IF NOT EXISTS "city" character varying`);
        await queryRunner.query(`ALTER TABLE "listing" ADD COLUMN IF NOT EXISTS "postcode" character varying`);
        await queryRunner.query(`ALTER TABLE "listing" ADD COLUMN IF NOT EXISTS "country" character varying`);
        await queryRunner.query(`
            UPDATE "listing"
            SET
                "name" = COALESCE(NULLIF("name", ''), "location", ''),
                "streetAddress" = COALESCE("streetAddress", ''),
                "city" = COALESCE(NULLIF("city", ''), "location", ''),
                "postcode" = COALESCE("postcode", ''),
                "country" = COALESCE(NULLIF("country", ''), 'Saudi Arabia')
        `);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "name" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "streetAddress" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "city" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "postcode" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "country" SET NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "listing" DROP COLUMN IF EXISTS "country"`);
        await queryRunner.query(`ALTER TABLE "listing" DROP COLUMN IF EXISTS "postcode"`);
        await queryRunner.query(`ALTER TABLE "listing" DROP COLUMN IF EXISTS "city"`);
        await queryRunner.query(`ALTER TABLE "listing" DROP COLUMN IF EXISTS "streetAddress"`);
        await queryRunner.query(`ALTER TABLE "listing" DROP COLUMN IF EXISTS "name"`);
    }

}
