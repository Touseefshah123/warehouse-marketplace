import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixSellerTeamMemberColumns1772100000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Make userId nullable
    await queryRunner.query(`
      ALTER TABLE "seller_team_member"
      ALTER COLUMN "userId" DROP NOT NULL
    `);

    // Rename emails → email (if emails column exists)
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'seller_team_member' AND column_name = 'emails'
        ) THEN
          ALTER TABLE "seller_team_member" RENAME COLUMN "emails" TO "email";
        END IF;
      END$$;
    `);

    // Add email column if neither emails nor email exists
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'seller_team_member' AND column_name = 'email'
        ) THEN
          ALTER TABLE "seller_team_member" ADD COLUMN "email" varchar NULL;
        END IF;
      END$$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "seller_team_member"
      ALTER COLUMN "userId" SET NOT NULL
    `);
    await queryRunner.query(`
      ALTER TABLE "seller_team_member" RENAME COLUMN "email" TO "emails"
    `);
  }
}
