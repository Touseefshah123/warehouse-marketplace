import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import {
  IBookingStats,
  IDashboardStats,
} from '../interfaces/booking.interface';
import { DateService } from '../../common/date.service';

type StatsRow = {
  activeWarehouses: number;
  palletsInStorage: string;
  activeBookings: number;
  pendingApproval: number;
  endingSoon: number;
  totalMonthlySpend: string;
  currentMonthCost: string;
};

const BUYER_BOOKINGS_SQL = `
  SELECT
    COUNT(CASE WHEN b.status = $1 THEN 1 END)::int AS "activeBookings",
    COUNT(CASE WHEN b.status = $2 THEN 1 END)::int AS "pendingApproval",
    COUNT(CASE WHEN b.status = $1 AND b."endDate" BETWEEN $3 AND $4 THEN 1 END)::int AS "endingSoon",
    COALESCE(SUM(CASE WHEN b.status = ANY($5)
      THEN b."numberOfPallets" * l."pricePerPalletePerMonth" * (1 + fc."buyerCommissionRate" / 100.0)
      END), 0) AS "totalMonthlySpend",
    COALESCE(SUM(CASE WHEN b.status = ANY($5)
      THEN b."numberOfPallets" * l."pricePerPalletePerMonth" * (1 + fc."buyerCommissionRate" / 100.0)
      END), 0)
    + COALESCE((
        SELECT SUM(
          CASE WHEN im."handlingType" = 'INBOUND'
            THEN im.quantity * l2."inboundHandlingFee"
            ELSE im.quantity * l2."outboundHandlingFee"
          END
        )
        FROM inventory_meta im
        INNER JOIN booking bk ON bk.id = im."bookingId"
        INNER JOIN listing l2 ON l2.id = bk."listingId"
        WHERE bk."buyerId" = $6
          AND im."createdAt" >= $7 AND im."createdAt" < $8
      ), 0) AS "currentMonthCost"
  FROM booking b
  LEFT JOIN listing l ON b."listingId" = l.id
  CROSS JOIN (SELECT "buyerCommissionRate" FROM flx_charges LIMIT 1) fc
  WHERE b."buyerId" = $6
`;

const BUYER_DASHBOARD_SQL = `
  SELECT
    COUNT(DISTINCT CASE WHEN b.status = $1 THEN b."listingId" END)::int AS "activeWarehouses",
    COALESCE(SUM(CASE WHEN b.status = $1 THEN b."numberOfPallets" END), 0)::int AS "palletsInStorage",
    COUNT(CASE WHEN b.status = $1 THEN 1 END)::int      AS "activeBookings",
    COUNT(CASE WHEN b.status = $2 THEN 1 END)::int      AS "pendingApproval",
    COALESCE(SUM(CASE WHEN b.status = ANY($3)
      THEN b."numberOfPallets" * l."pricePerPalletePerMonth" * (1 + fc."buyerCommissionRate" / 100.0)
      END), 0)
    + COALESCE((
        SELECT SUM(
          CASE WHEN im."handlingType" = 'INBOUND'
            THEN im.quantity * l2."inboundHandlingFee"
            ELSE im.quantity * l2."outboundHandlingFee"
          END
        )
        FROM inventory_meta im
        INNER JOIN booking bk ON bk.id = im."bookingId"
        INNER JOIN listing l2 ON l2.id = bk."listingId"
        WHERE bk."buyerId" = $4
          AND im."createdAt" >= $5 AND im."createdAt" < $6
      ), 0) AS "currentMonthCost"
  FROM booking b
  LEFT JOIN listing l ON b."listingId" = l.id
  CROSS JOIN (SELECT "buyerCommissionRate" FROM flx_charges LIMIT 1) fc
  WHERE b."buyerId" = $4
`;

const GLOBAL_STATS_SQL = `
  SELECT
    COUNT(DISTINCT CASE WHEN b.status = $1 THEN b."listingId" END)::int AS "activeWarehouses",
    COALESCE(SUM(CASE WHEN b.status = $1 THEN b."numberOfPallets" END), 0)::int AS "palletsInStorage",
    COUNT(CASE WHEN b.status = $1 THEN 1 END)::int AS "activeBookings",
    COUNT(CASE WHEN b.status = $2 THEN 1 END)::int AS "pendingApproval",
    COUNT(CASE WHEN b.status = $1 AND b."endDate" BETWEEN $3 AND $4 THEN 1 END)::int AS "endingSoon",
    COALESCE(SUM(CASE WHEN b.status = ANY($5)
      THEN b."numberOfPallets" * l."pricePerPalletePerMonth" * (1 + fc."buyerCommissionRate" / 100.0)
      END), 0) AS "totalMonthlySpend",
    COALESCE(SUM(CASE WHEN b.status = ANY($5)
      THEN b."numberOfPallets" * l."pricePerPalletePerMonth" * (1 + fc."buyerCommissionRate" / 100.0)
      END), 0)
    + COALESCE((
        SELECT SUM(
          CASE WHEN im."handlingType" = 'INBOUND'
            THEN im.quantity * l2."inboundHandlingFee"
            ELSE im.quantity * l2."outboundHandlingFee"
          END
        )
        FROM inventory_meta im
        INNER JOIN booking bk ON bk.id = im."bookingId"
        INNER JOIN listing l2 ON l2.id = bk."listingId"
        WHERE im."createdAt" >= $6 AND im."createdAt" < $7
      ), 0) AS "currentMonthCost"
  FROM booking b
  LEFT JOIN listing l ON b."listingId" = l.id
  CROSS JOIN (SELECT "buyerCommissionRate" FROM flx_charges LIMIT 1) fc
`;

@Injectable()
export class FetchBookingAnalyticsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly dateService: DateService,
  ) {}

  async fetchBookingStats(buyerId: string): Promise<IBookingStats> {
    const { today, soonDate } = this.dateService.endingSoonWindow();
    const { firstDay, nextFirstDay } = this.dateService.currentMonthWindow();
    const activeStatuses = [BookingStatus.IN_PROGRESS, BookingStatus.UPCOMING];

    const [row] = await this.dataSource.query<StatsRow[]>(BUYER_BOOKINGS_SQL, [
      BookingStatus.IN_PROGRESS,
      BookingStatus.UPCOMING,
      today,
      soonDate,
      activeStatuses,
      buyerId,
      firstDay,
      nextFirstDay,
    ]);

    return {
      activeBookings: Number(row?.activeBookings ?? 0),
      pendingApproval: Number(row?.pendingApproval ?? 0),
      endingSoon: Number(row?.endingSoon ?? 0),
      totalMonthlySpend: Number(row?.totalMonthlySpend ?? 0),
      currentMonthCost: Number(row?.currentMonthCost ?? 0),
    };
  }

  async BookingDashboardStats(buyerId: string): Promise<IDashboardStats> {
    const { firstDay, nextFirstDay } = this.dateService.currentMonthWindow();
    const activeStatuses = [BookingStatus.IN_PROGRESS, BookingStatus.UPCOMING];

    const [row] = await this.dataSource.query<StatsRow[]>(BUYER_DASHBOARD_SQL, [
      BookingStatus.IN_PROGRESS,
      BookingStatus.UPCOMING,
      activeStatuses,
      buyerId,
      firstDay,
      nextFirstDay,
    ]);

    return {
      activeWarehouses: Number(row?.activeWarehouses ?? 0),
      palletsInStorage: Number(row?.palletsInStorage ?? 0),
      activeBookings: Number(row?.activeBookings ?? 0),
      pendingApproval: Number(row?.pendingApproval ?? 0),
      currentMonthCost: Number(row?.currentMonthCost ?? 0),
    };
  }

  async fetchGlobalStats(): Promise<IBookingStats> {
    const { today, soonDate } = this.dateService.endingSoonWindow();
    const { firstDay, nextFirstDay } = this.dateService.currentMonthWindow();
    const activeStatuses = [BookingStatus.IN_PROGRESS, BookingStatus.UPCOMING];

    const [row] = await this.dataSource.query<StatsRow[]>(GLOBAL_STATS_SQL, [
      BookingStatus.IN_PROGRESS,
      BookingStatus.UPCOMING,
      today,
      soonDate,
      activeStatuses,
      firstDay,
      nextFirstDay,
    ]);

    return {
      activeBookings: Number(row?.activeBookings ?? 0),
      pendingApproval: Number(row?.pendingApproval ?? 0),
      endingSoon: Number(row?.endingSoon ?? 0),
      totalMonthlySpend: Number(row?.totalMonthlySpend ?? 0),
      currentMonthCost: Number(row?.currentMonthCost ?? 0),
    };
  }
}
