CREATE TABLE IF NOT EXISTS "migrations" (
  "id" SERIAL NOT NULL,
  "timestamp" bigint NOT NULL,
  "name" character varying NOT NULL,
  CONSTRAINT "PK_migrations_id" PRIMARY KEY ("id")
);

INSERT INTO "migrations" ("timestamp", "name")
SELECT v."timestamp", v."name"
FROM (
  VALUES
    (1771774642032::bigint, 'InitialSchema1771774642032'),
    (1771823832518::bigint, 'AddIndexes1771823832518'),
    (1771863688144::bigint, 'MakeListingColumnsNullable1771863688144'),
    (1771900000000::bigint, 'DropCvvFromBookingPayment1771900000000'),
    (1772000000000::bigint, 'AddEmailNullableUserIdToBusinessTeamMember1772000000000'),
    (1772100000000::bigint, 'FixSellerTeamMemberColumns1772100000000'),
    (1772518390940::bigint, 'AddUserRole1772518390940'),
    (1772519271669::bigint, 'AddUserRole1772519271669'),
    (1773031533256::bigint, 'WatchListEntity1773031533256'),
    (1773046105659::bigint, 'AddMaximumTemperature1773046105659'),
    (1773640247326::bigint, 'AddTeamRole1773640247326'),
    (1773700000000::bigint, 'AddSellerServicesEnumValues1773700000000'),
    (1773800000000::bigint, 'RenameBookingConfirmedToPaid1773800000000'),
    (1774523829951::bigint, 'AddBookingExtension1774523829951'),
    (1774523900000::bigint, 'AddMissingTeamAndSellerIndexes1774523900000'),
    (1774523950000::bigint, 'SetUsersTypeNotNull1774523950000'),
    (1774600000000::bigint, 'ConvertVerificationIdsToVarchar1774600000000'),
    (1774616218912::bigint, 'ChangedBookingEntity1774616218912'),
    (1774617000000::bigint, 'CleanupSellerServicesEnum1774617000000'),
    (1774617095017::bigint, 'CreateShipmentTables1774617095017'),
    (1774700000000::bigint, 'MakeUsersTypeNullable1774700000000'),
    (1774800000000::bigint, 'AddInventoryMetaColumns1774800000000'),
    (1774900000000::bigint, 'AddDiscountFieldsAndBreakdownAmount1774900000000'),
    (1774910000000::bigint, 'AddTeamMemberRoles1774910000000')
) AS v("timestamp", "name")
WHERE NOT EXISTS (
  SELECT 1
  FROM "migrations" m
  WHERE m."timestamp" = v."timestamp"
    AND m."name" = v."name"
);
