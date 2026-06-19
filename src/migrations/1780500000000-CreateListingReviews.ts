import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateListingReviews1780500000000 implements MigrationInterface {
  name = 'CreateListingReviews1780500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "listing_reviews" (
        "id"           UUID              NOT NULL DEFAULT uuid_generate_v4(),
        "descriptions" VARCHAR           NOT NULL,
        "rating"       INTEGER           NOT NULL,
        "listingId"    UUID              NOT NULL,
        "buyerId"      UUID              NOT NULL,
        "createdAt"    TIMESTAMP         NOT NULL DEFAULT now(),
        "updatedAt"    TIMESTAMP         NOT NULL DEFAULT now(),
        CONSTRAINT "PK_listing_reviews_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_listing_reviews_listing"
          FOREIGN KEY ("listingId") REFERENCES "listing"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_listing_reviews_buyer"
          FOREIGN KEY ("buyerId") REFERENCES "buyer"("id") ON DELETE CASCADE,
        CONSTRAINT "CHK_listing_reviews_rating"
          CHECK ("rating" BETWEEN 1 AND 5)
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_listing_image_listingId"
      ON "listing_reviews" ("listingId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_listing_image_listingId"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "listing_reviews"`);
  }
}
