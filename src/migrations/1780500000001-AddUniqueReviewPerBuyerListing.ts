import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueReviewPerBuyerListing1780500000001
  implements MigrationInterface
{
  name = 'AddUniqueReviewPerBuyerListing1780500000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Remove duplicate rows, keeping the earliest review per buyer+listing
    await queryRunner.query(`
      DELETE FROM "listing_reviews" r1
      USING "listing_reviews" r2
      WHERE r1."createdAt" > r2."createdAt"
        AND r1."buyerId" = r2."buyerId"
        AND r1."listingId" = r2."listingId"
    `);

    await queryRunner.query(`
      ALTER TABLE "listing_reviews"
      ADD CONSTRAINT "UQ_listing_reviews_buyer_listing"
      UNIQUE ("buyerId", "listingId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "listing_reviews"
      DROP CONSTRAINT "UQ_listing_reviews_buyer_listing"
    `);
  }
}
