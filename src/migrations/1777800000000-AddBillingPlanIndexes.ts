import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBillingPlanIndexes1777800000000 implements MigrationInterface {
  name = 'AddBillingPlanIndexes1777800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_billing_plan_nextBillingDate" ON "booking_billing_plan" ("nextBillingDate")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_billing_plan_frequency" ON "booking_billing_plan" ("frequency")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_billing_plan_frequency"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_billing_plan_nextBillingDate"`);
  }
}
