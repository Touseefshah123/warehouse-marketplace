import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEmailNullableUserIdToBusinessTeamMember1772000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop the NOT NULL FK constraint on userId
    await queryRunner.query(`
      ALTER TABLE "business_team_member"
        DROP CONSTRAINT IF EXISTS "FK_business_team_member_userId"
    `);

    // Make userId nullable
    await queryRunner.query(`
      ALTER TABLE "business_team_member"
        ALTER COLUMN "userId" DROP NOT NULL
    `);

    // Add email column
    await queryRunner.query(`
      ALTER TABLE "business_team_member"
        ADD COLUMN IF NOT EXISTS "email" character varying
    `);

    // Re-add FK as optional (nullable FK is allowed)
    await queryRunner.query(`
      ALTER TABLE "business_team_member"
        ADD CONSTRAINT "FK_business_team_member_userId"
        FOREIGN KEY ("userId") REFERENCES "users"("id")
        ON DELETE SET NULL ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "business_team_member"
        DROP CONSTRAINT IF EXISTS "FK_business_team_member_userId"
    `);

    await queryRunner.query(`
      ALTER TABLE "business_team_member"
        DROP COLUMN IF EXISTS "email"
    `);

    await queryRunner.query(`
      ALTER TABLE "business_team_member"
        ALTER COLUMN "userId" SET NOT NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "business_team_member"
        ADD CONSTRAINT "FK_business_team_member_userId"
        FOREIGN KEY ("userId") REFERENCES "users"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }
}
