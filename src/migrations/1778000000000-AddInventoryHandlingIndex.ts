import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddInventoryHandlingIndex1778000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_inventory_meta_handling" ON "inventory_meta" ("handlingType", "handlingStatus")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_inventory_meta_handling"`,
    );
  }
}
