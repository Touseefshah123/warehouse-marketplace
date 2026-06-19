import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTeamMemberRoles1774910000000 implements MigrationInterface {
  name = 'AddTeamMemberRoles1774910000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ── seller_team_member ────────────────────────────────────────────────────
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'seller_team_member_role_enum') THEN
          CREATE TYPE "public"."seller_team_member_role_enum" AS ENUM('ADMIN', 'STANDARD_OPERATOR');
        END IF;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'seller_team_member' AND column_name = 'role') THEN
          ALTER TABLE "seller_team_member"
            ADD "role" "public"."seller_team_member_role_enum" NOT NULL DEFAULT 'STANDARD_OPERATOR';
        END IF;
      END $$;
    `);

    // ── business_team_member ──────────────────────────────────────────────────
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'business_team_member_role_enum') THEN
          CREATE TYPE "public"."business_team_member_role_enum" AS ENUM('ADMIN', 'STANDARD_USER');
        END IF;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'business_team_member' AND column_name = 'role') THEN
          ALTER TABLE "business_team_member"
            ADD "role" "public"."business_team_member_role_enum" NOT NULL DEFAULT 'STANDARD_USER';
        END IF;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "business_team_member" DROP COLUMN IF EXISTS "role"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."business_team_member_role_enum"`);

    await queryRunner.query(`ALTER TABLE "seller_team_member" DROP COLUMN IF EXISTS "role"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."seller_team_member_role_enum"`);
  }
}
