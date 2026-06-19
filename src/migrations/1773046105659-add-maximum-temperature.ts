import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMaximumTemperature1773046105659 implements MigrationInterface {
    name = 'AddMaximumTemperature1773046105659'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "listing" ADD "maximumTemperature" integer`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "listing" DROP COLUMN "maximumTemperature"`);
    }

}
