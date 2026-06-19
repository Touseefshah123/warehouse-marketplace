import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateShipmentTables1774617095017 implements MigrationInterface {
    name = 'CreateShipmentTables1774617095017'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."shipment_status_history_previousstatus_enum" AS ENUM('REQUESTED', 'SCHEDULED', 'IN_TRANSIT', 'DELAYED', 'COMPLETED', 'REJECTED', 'CANCELLED')`);
        await queryRunner.query(`CREATE TYPE "public"."shipment_status_history_newstatus_enum" AS ENUM('REQUESTED', 'SCHEDULED', 'IN_TRANSIT', 'DELAYED', 'COMPLETED', 'REJECTED', 'CANCELLED')`);
        await queryRunner.query(`CREATE TYPE "public"."shipment_status_history_performedbyrole_enum" AS ENUM('BUYER', 'WAREHOUSE_STAFF', 'DOCK_TEAM', 'OPERATIONS_ADMIN', 'SYSTEM')`);
        await queryRunner.query(`CREATE TABLE "shipment_status_history" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "shipmentId" uuid NOT NULL, "previousStatus" "public"."shipment_status_history_previousstatus_enum", "newStatus" "public"."shipment_status_history_newstatus_enum" NOT NULL, "changedBy" uuid, "performedByRole" "public"."shipment_status_history_performedbyrole_enum", "reason" character varying, "delayReason" character varying, "changedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_ed8735b581a68c1c5a84b6121da" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_shipment_history_changedAt" ON "shipment_status_history" ("changedAt") `);
        await queryRunner.query(`CREATE INDEX "IDX_shipment_history_shipmentId" ON "shipment_status_history" ("shipmentId") `);
        await queryRunner.query(`CREATE TYPE "public"."shipment_type_enum" AS ENUM('INBOUND', 'OUTBOUND')`);
        await queryRunner.query(`CREATE TYPE "public"."shipment_status_enum" AS ENUM('REQUESTED', 'SCHEDULED', 'IN_TRANSIT', 'DELAYED', 'COMPLETED', 'REJECTED', 'CANCELLED')`);
        await queryRunner.query(`CREATE TABLE "shipment" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "bookingId" uuid NOT NULL, "type" "public"."shipment_type_enum" NOT NULL, "pallets" integer NOT NULL, "batchNumber" character varying, "requestedDate" date NOT NULL, "scheduledDate" date, "ArrivalDate" date, "DispatchDate" date, "specialHandling" character varying, "status" "public"."shipment_status_enum" NOT NULL DEFAULT 'REQUESTED', "handlingFeePerPallet" numeric(10,2), "totalHandlingFee" numeric(10,2), "referenceNumber" character varying, "dock" character varying, "slaHours" integer, "specialInstructions" character varying, "notes" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_f51f635db95c534ca206bf7a0a4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_shipment_bookingId_type_status" ON "shipment" ("bookingId", "type", "status") `);
        await queryRunner.query(`CREATE INDEX "IDX_shipment_type" ON "shipment" ("type") `);
        await queryRunner.query(`CREATE INDEX "IDX_shipment_status" ON "shipment" ("status") `);
        await queryRunner.query(`CREATE INDEX "IDX_shipment_bookingId" ON "shipment" ("bookingId") `);
        await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "requiresInboundHandling"`);
        await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "expectedInboundDate"`);
        await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "requiresOutboundHandling"`);
        await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "expectedOutboundDate"`);
        await queryRunner.query(`ALTER TABLE "shipment_status_history" ADD CONSTRAINT "FK_283915608443c62be11e6b6f077" FOREIGN KEY ("shipmentId") REFERENCES "shipment"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "shipment_status_history" ADD CONSTRAINT "FK_e9b3e8abbc0df289f96920b994e" FOREIGN KEY ("changedBy") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "shipment" ADD CONSTRAINT "FK_c90234206c37cd853b773e8c358" FOREIGN KEY ("bookingId") REFERENCES "booking"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shipment" DROP CONSTRAINT "FK_c90234206c37cd853b773e8c358"`);
        await queryRunner.query(`ALTER TABLE "shipment_status_history" DROP CONSTRAINT "FK_e9b3e8abbc0df289f96920b994e"`);
        await queryRunner.query(`ALTER TABLE "shipment_status_history" DROP CONSTRAINT "FK_283915608443c62be11e6b6f077"`);
        await queryRunner.query(`ALTER TABLE "booking" ADD "expectedOutboundDate" date`);
        await queryRunner.query(`ALTER TABLE "booking" ADD "requiresOutboundHandling" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "booking" ADD "expectedInboundDate" date`);
        await queryRunner.query(`ALTER TABLE "booking" ADD "requiresInboundHandling" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`DROP INDEX "public"."IDX_shipment_bookingId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_shipment_status"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_shipment_type"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_shipment_bookingId_type_status"`);
        await queryRunner.query(`DROP TABLE "shipment"`);
        await queryRunner.query(`DROP TYPE "public"."shipment_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."shipment_type_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_shipment_history_shipmentId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_shipment_history_changedAt"`);
        await queryRunner.query(`DROP TABLE "shipment_status_history"`);
        await queryRunner.query(`DROP TYPE "public"."shipment_status_history_performedbyrole_enum"`);
        await queryRunner.query(`DROP TYPE "public"."shipment_status_history_newstatus_enum"`);
        await queryRunner.query(`DROP TYPE "public"."shipment_status_history_previousstatus_enum"`);
    }

}
