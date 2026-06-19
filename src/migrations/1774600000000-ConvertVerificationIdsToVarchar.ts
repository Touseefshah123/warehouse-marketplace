import { MigrationInterface, QueryRunner } from 'typeorm';

export class ConvertVerificationIdsToVarchar1774600000000
  implements MigrationInterface
{
  name = 'ConvertVerificationIdsToVarchar1774600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "iqama_holder" ALTER COLUMN "iqamaId" TYPE varchar USING "iqamaId"::varchar`,
    );
    await queryRunner.query(
      `ALTER TABLE "visa_holder" ALTER COLUMN "passportNumber" TYPE varchar USING "passportNumber"::varchar`,
    );
    await queryRunner.query(
      `ALTER TABLE "citizen_holder" ALTER COLUMN "citizenId" TYPE varchar USING "citizenId"::varchar`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "citizen_holder" ALTER COLUMN "citizenId" TYPE bigint USING "citizenId"::bigint`,
    );
    await queryRunner.query(
      `ALTER TABLE "visa_holder" ALTER COLUMN "passportNumber" TYPE bigint USING "passportNumber"::bigint`,
    );
    await queryRunner.query(
      `ALTER TABLE "iqama_holder" ALTER COLUMN "iqamaId" TYPE bigint USING "iqamaId"::bigint`,
    );
  }
}
