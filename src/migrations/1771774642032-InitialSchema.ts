import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1771774642032 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // ─── Extensions ────────────────────────────────────────────────────────────
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // ─── Enum Types ────────────────────────────────────────────────────────────
    await queryRunner.query(
      `CREATE TYPE "public"."users_type_enum" AS ENUM('IQAMA_HOLDER','BUSINESS_VISA','SAUDI_CITIZEN')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."buyer_type_enum" AS ENUM('INDIVIDUAL','BUSINESS')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."buyer_storage_type_preferences_preferredtype_enum" AS ENUM('COLD','DRY')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."seller_storage_types_storagetypeoffered_enum" AS ENUM('COLD','DRY')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."seller_services_service_enum" AS ENUM('NAME')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."listing_storagetype_enum" AS ENUM('COLD','DRY')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."listing_palletunit_enum" AS ENUM('PALLET','CUBIC_METER')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."listing_pallettype_enum" AS ENUM('STANDARD','EURO')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."booking_storagetype_enum" AS ENUM('COLD','DRY')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."booking_status_enum" AS ENUM('PENDING','CONFIRMED','IN_PROGRESS','COMPLETED','CANCELLED','REJECTED')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."booking_payment_paymentstatus_enum" AS ENUM('UNPAID','PROCESSING','PAID','FAILED','REFUNDED','PARTIALLY_REFUNDED')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."booking_status_history_previousstatus_enum" AS ENUM('PENDING','CONFIRMED','IN_PROGRESS','COMPLETED','CANCELLED','REJECTED')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."booking_status_history_newstatus_enum" AS ENUM('PENDING','CONFIRMED','IN_PROGRESS','COMPLETED','CANCELLED','REJECTED')`,
    );

    // ─── users ─────────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id"                uuid         NOT NULL DEFAULT uuid_generate_v4(),
        "fName"             varchar      NOT NULL,
        "lName"             varchar      NOT NULL,
        "email"             varchar      NOT NULL,
        "clerkUserId"       varchar      NOT NULL,
        "termsAccepted"     boolean      NOT NULL,
        "type"              "public"."users_type_enum" NOT NULL,
        "citizenId"         varchar,
        "verifiedById"      uuid,
        "isVerified"        boolean,
        "createdAt"         TIMESTAMP    NOT NULL DEFAULT now(),
        "updatedAt"         TIMESTAMP    NOT NULL DEFAULT now(),
        "isProfileComplete" boolean      NOT NULL DEFAULT false,
        "onboardingStep"    integer      NOT NULL DEFAULT 0,
        "onboardingType"    varchar,
        CONSTRAINT "UQ_users_email"        UNIQUE ("email"),
        CONSTRAINT "UQ_users_clerkUserId"  UNIQUE ("clerkUserId"),
        CONSTRAINT "PK_users"              PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "users"
        ADD CONSTRAINT "FK_users_verifiedById"
        FOREIGN KEY ("verifiedById") REFERENCES "users"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── citizen_holder ────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "citizen_holder" (
        "id"                   uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "citizenId"            integer   NOT NULL,
        "userId"               uuid      NOT NULL,
        "citizenCardImageUrl"  varchar,
        "createdAt"            TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"            TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_citizen_holder_citizenId" UNIQUE ("citizenId"),
        CONSTRAINT "PK_citizen_holder"           PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "citizen_holder"
        ADD CONSTRAINT "FK_citizen_holder_userId"
        FOREIGN KEY ("userId") REFERENCES "users"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── iqama_holder ──────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "iqama_holder" (
        "id"             uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "iqamaId"        integer   NOT NULL,
        "userId"         uuid      NOT NULL,
        "iqamaImageUrl"  varchar,
        "createdAt"      TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"      TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_iqama_holder_iqamaId" UNIQUE ("iqamaId"),
        CONSTRAINT "PK_iqama_holder"         PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "iqama_holder"
        ADD CONSTRAINT "FK_iqama_holder_userId"
        FOREIGN KEY ("userId") REFERENCES "users"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── visa_holder ───────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "visa_holder" (
        "id"               uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "passportNumber"   integer   NOT NULL,
        "userId"           uuid      NOT NULL,
        "visaNumber"       integer   NOT NULL,
        "passportImageUrl" varchar,
        "visaImageUrl"     varchar,
        "createdAt"        TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"        TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_visa_holder_passportNumber" UNIQUE ("passportNumber"),
        CONSTRAINT "PK_visa_holder"                PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "visa_holder"
        ADD CONSTRAINT "FK_visa_holder_userId"
        FOREIGN KEY ("userId") REFERENCES "users"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── buyer ─────────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "buyer" (
        "id"                   uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "type"                 "public"."buyer_type_enum" NOT NULL,
        "ownerId"              uuid      NOT NULL,
        "preferredSearchRange" integer,
        "preferredCity"        varchar,
        "createdAt"            TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"            TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_buyer" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "buyer"
        ADD CONSTRAINT "FK_buyer_ownerId"
        FOREIGN KEY ("ownerId") REFERENCES "users"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── business ──────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "business" (
        "id"                 uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "legalName"          varchar,
        "type"               varchar,
        "country"            varchar,
        "registrationNumber" varchar,
        "vatNumber"          varchar,
        "websiteUrl"         varchar,
        "buyerId"            uuid,
        "tradeLicenceImage"  varchar,
        "createdAt"          TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"          TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_business" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "business"
        ADD CONSTRAINT "FK_business_buyerId"
        FOREIGN KEY ("buyerId") REFERENCES "buyer"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── seller ────────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "seller" (
        "id"                                uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "ownerId"                           uuid      NOT NULL,
        "businessId"                        uuid,
        "operatorType"                      varchar,
        "numberOfYearsInOperation"          integer,
        "numberOfFacilities"                integer,
        "insuranceCertificationImageUrl"    varchar,
        "commercialRegistrationImageUrl"    varchar,
        "createdAt"                         TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"                         TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_seller" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "seller"
        ADD CONSTRAINT "FK_seller_ownerId"
        FOREIGN KEY ("ownerId") REFERENCES "users"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "seller"
        ADD CONSTRAINT "FK_seller_businessId"
        FOREIGN KEY ("businessId") REFERENCES "business"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── buyer_storage_type_preferences ────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "buyer_storage_type_preferences" (
        "id"            uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "buyerId"       uuid      NOT NULL,
        "preferredType" "public"."buyer_storage_type_preferences_preferredtype_enum",
        "createdAt"     TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"     TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_buyer_storage_type_preferences" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "buyer_storage_type_preferences"
        ADD CONSTRAINT "FK_buyer_storage_type_preferences_buyerId"
        FOREIGN KEY ("buyerId") REFERENCES "buyer"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── business_team_member ──────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "business_team_member" (
        "id"         uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "businessId" uuid      NOT NULL,
        "userId"     uuid      NOT NULL,
        "createdAt"  TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"  TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_business_team_member" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "business_team_member"
        ADD CONSTRAINT "FK_business_team_member_businessId"
        FOREIGN KEY ("businessId") REFERENCES "business"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "business_team_member"
        ADD CONSTRAINT "FK_business_team_member_userId"
        FOREIGN KEY ("userId") REFERENCES "users"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── seller_team_member ────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "seller_team_member" (
        "id"         uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "businessId" uuid      NOT NULL,
        "userId"     uuid      NOT NULL,
        "createdAt"  TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"  TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_seller_team_member" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "seller_team_member"
        ADD CONSTRAINT "FK_seller_team_member_businessId"
        FOREIGN KEY ("businessId") REFERENCES "business"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "seller_team_member"
        ADD CONSTRAINT "FK_seller_team_member_userId"
        FOREIGN KEY ("userId") REFERENCES "users"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── seller_storage_types ──────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "seller_storage_types" (
        "id"                 uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "sellerId"           uuid      NOT NULL,
        "storageTypeOffered" "public"."seller_storage_types_storagetypeoffered_enum" NOT NULL,
        "createdAt"          TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"          TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_seller_storage_types" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "seller_storage_types"
        ADD CONSTRAINT "FK_seller_storage_types_sellerId"
        FOREIGN KEY ("sellerId") REFERENCES "seller"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── seller_services ───────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "seller_services" (
        "id"        uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "sellerId"  uuid      NOT NULL,
        "service"   "public"."seller_services_service_enum" NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_seller_services" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "seller_services"
        ADD CONSTRAINT "FK_seller_services_sellerId"
        FOREIGN KEY ("sellerId") REFERENCES "seller"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── listing ───────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "listing" (
        "id"                         uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "sellerId"                   uuid      NOT NULL,
        "location"                   varchar   NOT NULL,
        "description"                varchar   NOT NULL,
        "aboutFacility"              varchar   NOT NULL,
        "isPublished"                boolean   NOT NULL DEFAULT false,
        "storageType"                "public"."listing_storagetype_enum" NOT NULL,
        "palletUnit"                 "public"."listing_palletunit_enum"  NOT NULL,
        "palletType"                 "public"."listing_pallettype_enum"  NOT NULL,
        "maxPalletHeight"            integer   NOT NULL,
        "allowedGeneralGoods"        boolean   NOT NULL,
        "allowedHazardousMaterial"   boolean   NOT NULL,
        "totalPaletteCapacity"       integer   NOT NULL,
        "availablePaletteCapacity"   integer   NOT NULL,
        "minimumBookingQuantity"     integer   NOT NULL,
        "minimumDurationInNumberOfDays" integer NOT NULL,
        "availabilityStartDate"      date      NOT NULL,
        "availabilityEndDate"        date      NOT NULL,
        "pricePerPalletePerMonth"    integer   NOT NULL,
        "basePrice"                  integer   NOT NULL,
        "volumeDiscounts"            integer,
        "minimumVolume"              integer   NOT NULL,
        "longTermDiscounts"          integer   NOT NULL,
        "minimumDuration"            integer   NOT NULL,
        "inboundHandlingFee"         integer,
        "outboundHandlingFee"        integer,
        "transportType"              varchar   NOT NULL,
        "transportCoverageArea"      varchar   NOT NULL,
        "transportPricing"           integer   NOT NULL,
        "transportFee"               integer   NOT NULL,
        "createdAt"                  TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"                  TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_listing" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "listing"
        ADD CONSTRAINT "FK_listing_sellerId"
        FOREIGN KEY ("sellerId") REFERENCES "seller"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── listing_image ─────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "listing_image" (
        "id"        uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "imageUrl"  varchar   NOT NULL,
        "listingId" uuid      NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_listing_image" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "listing_image"
        ADD CONSTRAINT "FK_listing_image_listingId"
        FOREIGN KEY ("listingId") REFERENCES "listing"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── booking ───────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "booking" (
        "id"                       uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "buyerId"                  uuid      NOT NULL,
        "listingId"                uuid      NOT NULL,
        "storageType"              "public"."booking_storagetype_enum" NOT NULL,
        "numberOfPallets"          integer   NOT NULL,
        "startDate"                date      NOT NULL,
        "endDate"                  date      NOT NULL,
        "inventoryCategory"        varchar   NOT NULL,
        "skuReferenceNumber"       varchar   DEFAULT NULL,
        "isFragile"                boolean   NOT NULL DEFAULT false,
        "isTemperatureSensitive"   boolean   NOT NULL DEFAULT false,
        "requiresInboundHandling"  boolean   NOT NULL DEFAULT false,
        "expectedInboundDate"      date      DEFAULT NULL,
        "requiresOutboundHandling" boolean   NOT NULL DEFAULT false,
        "expectedOutboundDate"     date      DEFAULT NULL,
        "agreedToWarehouseRules"   boolean   NOT NULL DEFAULT false,
        "agreedToCancellationPolicy" boolean NOT NULL DEFAULT false,
        "status"                   "public"."booking_status_enum" NOT NULL DEFAULT 'PENDING',
        "createdAt"                TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"                TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_booking" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "booking"
        ADD CONSTRAINT "FK_booking_buyerId"
        FOREIGN KEY ("buyerId") REFERENCES "buyer"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "booking"
        ADD CONSTRAINT "FK_booking_listingId"
        FOREIGN KEY ("listingId") REFERENCES "listing"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── booking_price_breakdown ───────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "booking_price_breakdown" (
        "id"            uuid         NOT NULL DEFAULT uuid_generate_v4(),
        "bookingId"     uuid         NOT NULL,
        "ratePerPallet" numeric(10,2) NOT NULL,
        "monthlyCost"   numeric(10,2) NOT NULL,
        "durationMonths" integer     NOT NULL,
        "handlingFees"  numeric(10,2) NOT NULL DEFAULT 0,
        "subtotal"      numeric(10,2) NOT NULL,
        "dueNow"        numeric(10,2) NOT NULL,
        "createdAt"     TIMESTAMP    NOT NULL DEFAULT now(),
        CONSTRAINT "PK_booking_price_breakdown" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "booking_price_breakdown"
        ADD CONSTRAINT "FK_booking_price_breakdown_bookingId"
        FOREIGN KEY ("bookingId") REFERENCES "booking"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── booking_payment ───────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "booking_payment" (
        "id"             uuid         NOT NULL DEFAULT uuid_generate_v4(),
        "bookingId"      uuid         NOT NULL,
        "cardholderName" varchar      NOT NULL,
        "cardNumber"     varchar      NOT NULL,
        "expiryDate"     varchar      NOT NULL,
        "cvv"            varchar      NOT NULL,
        "billingName"    varchar      NOT NULL,
        "billingAddress" varchar      NOT NULL,
        "country"        varchar      NOT NULL,
        "city"           varchar      NOT NULL,
        "postalCode"     varchar      NOT NULL,
        "amount"         numeric(10,2) NOT NULL,
        "currency"       varchar      NOT NULL DEFAULT 'SAR',
        "paymentStatus"  "public"."booking_payment_paymentstatus_enum" NOT NULL DEFAULT 'UNPAID',
        "transactionId"  varchar      UNIQUE DEFAULT NULL,
        "createdAt"      TIMESTAMP    NOT NULL DEFAULT now(),
        "updatedAt"      TIMESTAMP    NOT NULL DEFAULT now(),
        CONSTRAINT "PK_booking_payment" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "booking_payment"
        ADD CONSTRAINT "FK_booking_payment_bookingId"
        FOREIGN KEY ("bookingId") REFERENCES "booking"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    // ─── booking_status_history ────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "booking_status_history" (
        "id"             uuid      NOT NULL DEFAULT uuid_generate_v4(),
        "bookingId"      uuid      NOT NULL,
        "previousStatus" "public"."booking_status_history_previousstatus_enum" DEFAULT NULL,
        "newStatus"      "public"."booking_status_history_newstatus_enum" NOT NULL,
        "changedBy"      uuid      DEFAULT NULL,
        "reason"         varchar   DEFAULT NULL,
        "changedAt"      TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_booking_status_history" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "booking_status_history"
        ADD CONSTRAINT "FK_booking_status_history_bookingId"
        FOREIGN KEY ("bookingId") REFERENCES "booking"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "booking_status_history"
        ADD CONSTRAINT "FK_booking_status_history_changedBy"
        FOREIGN KEY ("changedBy") REFERENCES "users"("id")
        ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop FK constraints and tables in reverse dependency order
    await queryRunner.query(`ALTER TABLE "booking_status_history" DROP CONSTRAINT IF EXISTS "FK_booking_status_history_changedBy"`);
    await queryRunner.query(`ALTER TABLE "booking_status_history" DROP CONSTRAINT IF EXISTS "FK_booking_status_history_bookingId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "booking_status_history"`);

    await queryRunner.query(`ALTER TABLE "booking_payment" DROP CONSTRAINT IF EXISTS "FK_booking_payment_bookingId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "booking_payment"`);

    await queryRunner.query(`ALTER TABLE "booking_price_breakdown" DROP CONSTRAINT IF EXISTS "FK_booking_price_breakdown_bookingId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "booking_price_breakdown"`);

    await queryRunner.query(`ALTER TABLE "booking" DROP CONSTRAINT IF EXISTS "FK_booking_listingId"`);
    await queryRunner.query(`ALTER TABLE "booking" DROP CONSTRAINT IF EXISTS "FK_booking_buyerId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "booking"`);

    await queryRunner.query(`ALTER TABLE "listing_image" DROP CONSTRAINT IF EXISTS "FK_listing_image_listingId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "listing_image"`);

    await queryRunner.query(`ALTER TABLE "listing" DROP CONSTRAINT IF EXISTS "FK_listing_sellerId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "listing"`);

    await queryRunner.query(`ALTER TABLE "seller_services" DROP CONSTRAINT IF EXISTS "FK_seller_services_sellerId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "seller_services"`);

    await queryRunner.query(`ALTER TABLE "seller_storage_types" DROP CONSTRAINT IF EXISTS "FK_seller_storage_types_sellerId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "seller_storage_types"`);

    await queryRunner.query(`ALTER TABLE "seller_team_member" DROP CONSTRAINT IF EXISTS "FK_seller_team_member_userId"`);
    await queryRunner.query(`ALTER TABLE "seller_team_member" DROP CONSTRAINT IF EXISTS "FK_seller_team_member_businessId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "seller_team_member"`);

    await queryRunner.query(`ALTER TABLE "business_team_member" DROP CONSTRAINT IF EXISTS "FK_business_team_member_userId"`);
    await queryRunner.query(`ALTER TABLE "business_team_member" DROP CONSTRAINT IF EXISTS "FK_business_team_member_businessId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "business_team_member"`);

    await queryRunner.query(`ALTER TABLE "buyer_storage_type_preferences" DROP CONSTRAINT IF EXISTS "FK_buyer_storage_type_preferences_buyerId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "buyer_storage_type_preferences"`);

    await queryRunner.query(`ALTER TABLE "seller" DROP CONSTRAINT IF EXISTS "FK_seller_businessId"`);
    await queryRunner.query(`ALTER TABLE "seller" DROP CONSTRAINT IF EXISTS "FK_seller_ownerId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "seller"`);

    await queryRunner.query(`ALTER TABLE "business" DROP CONSTRAINT IF EXISTS "FK_business_buyerId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "business"`);

    await queryRunner.query(`ALTER TABLE "buyer" DROP CONSTRAINT IF EXISTS "FK_buyer_ownerId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "buyer"`);

    await queryRunner.query(`ALTER TABLE "visa_holder" DROP CONSTRAINT IF EXISTS "FK_visa_holder_userId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "visa_holder"`);

    await queryRunner.query(`ALTER TABLE "iqama_holder" DROP CONSTRAINT IF EXISTS "FK_iqama_holder_userId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "iqama_holder"`);

    await queryRunner.query(`ALTER TABLE "citizen_holder" DROP CONSTRAINT IF EXISTS "FK_citizen_holder_userId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "citizen_holder"`);

    await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_users_verifiedById"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);

    // Drop enum types
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."booking_status_history_newstatus_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."booking_status_history_previousstatus_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."booking_payment_paymentstatus_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."booking_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."booking_storagetype_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."listing_pallettype_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."listing_palletunit_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."listing_storagetype_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."seller_services_service_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."seller_storage_types_storagetypeoffered_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."buyer_storage_type_preferences_preferredtype_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."buyer_type_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."users_type_enum"`);
  }
}
