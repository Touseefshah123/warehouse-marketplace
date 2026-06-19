import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSellerServicesEnumValues1773700000000 implements MigrationInterface {
  name = 'AddSellerServicesEnumValues1773700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."seller_services_service_enum" ADD VALUE IF NOT EXISTS 'PACKING'`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."seller_services_service_enum" ADD VALUE IF NOT EXISTS 'INVENTORY'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {}
}
