import { MigrationInterface, QueryRunner } from "typeorm";

export class MakeListingColumnsNullable1771863688144 implements MigrationInterface {
    name = 'MakeListingColumnsNullable1771863688144'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_listing_availabilityDates"`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "aboutFacility" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "storageType" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "palletUnit" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "palletType" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "maxPalletHeight" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "allowedGeneralGoods" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "allowedHazardousMaterial" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "totalPaletteCapacity" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "availablePaletteCapacity" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "minimumBookingQuantity" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "minimumDurationInNumberOfDays" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "availabilityStartDate" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "availabilityEndDate" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "pricePerPalletePerMonth" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "basePrice" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "minimumVolume" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "longTermDiscounts" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "minimumDuration" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "transportType" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "transportCoverageArea" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "transportPricing" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "transportFee" DROP NOT NULL`);
        await queryRunner.query(`CREATE INDEX "IDX_listing_availabilityDates" ON "listing" ("availabilityStartDate", "availabilityEndDate") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_listing_availabilityDates"`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "transportFee" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "transportPricing" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "transportCoverageArea" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "transportType" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "minimumDuration" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "longTermDiscounts" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "minimumVolume" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "basePrice" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "pricePerPalletePerMonth" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "availabilityEndDate" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "availabilityStartDate" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "minimumDurationInNumberOfDays" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "minimumBookingQuantity" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "availablePaletteCapacity" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "totalPaletteCapacity" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "allowedHazardousMaterial" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "allowedGeneralGoods" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "maxPalletHeight" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "palletType" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "palletUnit" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "storageType" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listing" ALTER COLUMN "aboutFacility" SET NOT NULL`);
        await queryRunner.query(`CREATE INDEX "IDX_listing_availabilityDates" ON "listing" ("availabilityEndDate", "availabilityStartDate") `);
    }

}
