import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAvailabilityReviewToListing1780100000000 implements MigrationInterface {
  name = 'AddAvailabilityReviewToListing1780100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."listing_availabilityreview_enum" AS ENUM('THREE_MONTHS', 'SIX_MONTHS')`,
    );
    await queryRunner.query(
      `ALTER TABLE "listing" ADD "availabilityReview" "public"."listing_availabilityreview_enum" NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "listing" DROP COLUMN "availabilityReview"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."listing_availabilityreview_enum"`,
    );
  }
}
