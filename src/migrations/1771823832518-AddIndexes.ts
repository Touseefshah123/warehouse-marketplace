import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIndexes1771823832518 implements MigrationInterface {
    name = 'AddIndexes1771823832518'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX "IDX_booking_listingId_status_dates" ON "booking" ("listingId", "status", "startDate", "endDate") `);
        await queryRunner.query(`CREATE INDEX "IDX_booking_dates" ON "booking" ("startDate", "endDate") `);
        await queryRunner.query(`CREATE INDEX "IDX_booking_status" ON "booking" ("status") `);
        await queryRunner.query(`CREATE INDEX "IDX_booking_buyerId" ON "booking" ("buyerId") `);
        await queryRunner.query(`CREATE INDEX "IDX_booking_listingId" ON "booking" ("listingId") `);
        await queryRunner.query(`CREATE INDEX "IDX_listing_sellerId" ON "listing" ("sellerId") `);
        await queryRunner.query(`CREATE INDEX "IDX_listing_createdAt" ON "listing" ("createdAt") `);
        await queryRunner.query(`CREATE INDEX "IDX_listing_availabilityDates" ON "listing" ("availabilityStartDate", "availabilityEndDate") `);
        await queryRunner.query(`CREATE INDEX "IDX_listing_isPublished" ON "listing" ("isPublished") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_listing_isPublished"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_listing_availabilityDates"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_listing_createdAt"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_listing_sellerId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_booking_listingId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_booking_buyerId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_booking_status"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_booking_dates"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_booking_listingId_status_dates"`);
    }

}
