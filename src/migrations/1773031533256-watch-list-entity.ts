import { MigrationInterface, QueryRunner } from "typeorm";

export class WatchListEntity1773031533256 implements MigrationInterface {
    name = 'WatchListEntity1773031533256'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "watchlist" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "buyerId" uuid NOT NULL, "listingId" uuid NOT NULL, "savedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_fe72f49ff22f094c08f58104d87" UNIQUE ("buyerId", "listingId"), CONSTRAINT "PK_0c8c0dbcc8d379117138e71ad5b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "watchlist" ADD CONSTRAINT "FK_1023d254ca0a5ceae7bb8f52820" FOREIGN KEY ("buyerId") REFERENCES "buyer"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "watchlist" ADD CONSTRAINT "FK_c2c3340657b1e34c6fe057ca4e7" FOREIGN KEY ("listingId") REFERENCES "listing"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "watchlist" DROP CONSTRAINT "FK_c2c3340657b1e34c6fe057ca4e7"`);
        await queryRunner.query(`ALTER TABLE "watchlist" DROP CONSTRAINT "FK_1023d254ca0a5ceae7bb8f52820"`);
        await queryRunner.query(`DROP TABLE "watchlist"`);
    }

}
