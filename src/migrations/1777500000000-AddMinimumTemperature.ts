import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMinimumTemperature1777500000000 implements MigrationInterface {
    name = 'AddMinimumTemperature1777500000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "listing" ADD "manimumTemperature" integer`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "listing" DROP COLUMN "manimumTemperature"`);
    }

}
