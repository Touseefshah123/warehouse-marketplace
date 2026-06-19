import { Injectable, HttpStatus } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { AppException } from '../../../exceptions/app.exception';
import { InvoiceService } from './invoice.service';
import { UserService } from '../../users/user.service';
import { PaginationService } from '../../common/pagination.service';
import { DateService } from '../../common/date.service';
import { BookingQueryDto } from '../../booking/dtos/booking-history-query.dto';
import { BillingOverviewQueryDto } from '../dtos/billing-overview-query.dto';
import {
  ISellerFinanceListResponse,
  ISellerFinanceStats,
  ISellerFinanceOverview,
  BillingOverViewResponse,
  IBuyerInvoiceHistoryResponse,
  ISellerFinanceRecordResponse,
} from '../interfaces/finance.interface';
import {
  BillingFrequency,
  InvoiceStatus,
} from '../../../constants/enums/payment-method.enum';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';

@Injectable()
export class SellerFinanceService {
  constructor(
    private readonly userService: UserService,
    private readonly paginationService: PaginationService,
    private readonly dataSource: DataSource,
    private readonly invoiceService: InvoiceService,
    private readonly dateService: DateService,
  ) {}

  private async getSellerListingIds(sellerId: string): Promise<string[]> {
    const rows = await this.dataSource
      .createQueryBuilder()
      .select('listing.id')
      .from('listing', 'listing')
      .where('listing."sellerId" = :sellerId', { sellerId })
      .getRawMany<{ listing_id: string }>();
    return rows.map((r) => r.listing_id);
  }

  async getFinanceOverview(userId: string): Promise<ISellerFinanceOverview> {
    const seller = await this.userService.getSellerContext(userId);
    const { firstDay, lastDay } = this.dateService.currentMonthWindow();
    const listingIds = await this.getSellerListingIds(seller.id);

    if (!listingIds.length) {
      return { thisMonthRevenue: 0, pendingPayouts: 0, storageUtilization: [] };
    }

    const [statsResult, utilizationRows] = await Promise.all([
      this.dataSource
        .createQueryBuilder()
        .select([
          `COALESCE(SUM(CASE WHEN i."paidAt" BETWEEN :firstDay AND :lastDay THEN i."baseAmount" - i."warehouseCommissionAmount" END), 0) AS "thisMonthRevenue"`,
          `COALESCE(SUM(CASE WHEN i."settledAt" IS NULL THEN i."baseAmount" - i."warehouseCommissionAmount" END), 0) AS "pendingPayouts"`,
        ])
        .from('invoice', 'i')
        .innerJoin('booking', 'b', 'b.id = i."bookingId"')
        .where('b."listingId" = ANY(:listingIds)', { listingIds })
        .andWhere('i.status = :paid', { paid: InvoiceStatus.PAID })
        .setParameters({
          firstDay,
          lastDay,
          listingIds,
          paid: InvoiceStatus.PAID,
        })
        .getRawOne<{ thisMonthRevenue: string; pendingPayouts: string }>(),

      this.dataSource
        .createQueryBuilder()
        .select([
          'b."storageType" AS "storageType"',
          'COALESCE(SUM(b."numberOfPallets"), 0)::int AS "usedCapacity"',
        ])
        .from('booking', 'b')
        .where('b."listingId" = ANY(:listingIds)', { listingIds })
        .andWhere('b.status = :status', { status: BookingStatus.IN_PROGRESS })
        .groupBy('b."storageType"')
        .setParameters({ listingIds, status: BookingStatus.IN_PROGRESS })
        .getRawMany<{ storageType: string; usedCapacity: number }>(),
    ]);

    const totalUsed = utilizationRows.reduce(
      (sum, r) => sum + Number(r.usedCapacity),
      0,
    );

    return {
      thisMonthRevenue: Number(statsResult?.thisMonthRevenue ?? 0),
      pendingPayouts: Number(statsResult?.pendingPayouts ?? 0),
      storageUtilization: utilizationRows.map((r) => ({
        storageType: r.storageType,
        usedCapacity: Number(r.usedCapacity),
        sharePercentage:
          totalUsed > 0
            ? Math.round((Number(r.usedCapacity) / totalUsed) * 100)
            : 0,
      })),
    };
  }

  async getSellerFinance(
    userId: string,
    query: BookingQueryDto,
  ): Promise<ISellerFinanceListResponse> {
    const seller = await this.userService.getSellerContext(userId);
    const { page, limit, skip } = this.paginationService.getPagination(query);
    const { firstDay, lastDay } = this.dateService.currentMonthWindow();

    const listingIds = await this.getSellerListingIds(seller.id);

    if (!listingIds.length) {
      return {
        stats: {
          thisMonthRevenue: 0,
          pendingPayout: 0,
          platformCommission: 0,
          lastPayoutDate: null,
        },
        total: 0,
        page,
        limit,
        payouts: [],
      };
    }

    const [statsResult, rows, countResult] = await Promise.all([
      this.dataSource
        .createQueryBuilder()
        .select([
          `COALESCE(SUM(CASE WHEN i."paidAt" BETWEEN :firstDay AND :lastDay THEN i."baseAmount" - i."warehouseCommissionAmount" END), 0) AS "thisMonthRevenue"`,
          `COALESCE(SUM(CASE WHEN i."paidAt" BETWEEN :firstDay AND :lastDay THEN i."warehouseCommissionAmount" END), 0) AS "platformCommission"`,

          `COALESCE(SUM(CASE WHEN i.status = :paid AND i."settledAt" IS NULL THEN i."baseAmount" - i."warehouseCommissionAmount" END), 0) AS "pendingPayout"`,
          `MAX(CASE WHEN i."settledAt" IS NOT NULL THEN i."settledAt" END) AS "lastPayoutDate"`,
        ])
        .from('invoice', 'i')
        .innerJoin('booking', 'b', 'b.id = i."bookingId"')
        .where('b."listingId" = ANY(:listingIds)', { listingIds })
        .andWhere('i.status = :paid', { paid: InvoiceStatus.PAID })
        .setParameters({ firstDay, lastDay, paid: InvoiceStatus.PAID })
        .getRawOne<{
          thisMonthRevenue: string;
          platformCommission: string;
          pendingPayout: string;
          lastPayoutDate: Date | null;
        }>(),

      this.dataSource
        .createQueryBuilder()
        .select([
          `DATE_TRUNC('month', i."periodStart") AS "periodStart"`,
          `(DATE_TRUNC('month', i."periodStart") + INTERVAL '1 month - 1 day') AS "periodEnd"`,
          `COALESCE(SUM(i."baseAmount"), 0) AS "grossRevenue"`,
          `COALESCE(SUM(i."warehouseCommissionAmount"), 0) AS "commission"`,
          `COALESCE(SUM(i."baseAmount" - i."warehouseCommissionAmount"), 0) AS "netEarnings"`,
          `MAX(i."paidAt") AS "payoutDate"`,
        ])
        .from('invoice', 'i')
        .innerJoin('booking', 'b', 'b.id = i."bookingId"')
        .where('b."listingId" = ANY(:listingIds)', { listingIds })
        .andWhere('i.status = :paid', { paid: InvoiceStatus.PAID })
        .groupBy(`DATE_TRUNC('month', i."periodStart")`)
        .orderBy(`DATE_TRUNC('month', i."periodStart")`, 'DESC')
        .limit(limit)
        .offset(skip)
        .setParameters({ listingIds, paid: InvoiceStatus.PAID })
        .getRawMany<{
          periodStart: Date;
          periodEnd: Date;
          grossRevenue: string;
          commission: string;
          netEarnings: string;
          payoutDate: Date | null;
        }>(),

      this.dataSource
        .createQueryBuilder()
        .select(
          `COUNT(DISTINCT DATE_TRUNC('month', i."periodStart"))::int`,
          'total',
        )
        .from('invoice', 'i')
        .innerJoin('booking', 'b', 'b.id = i."bookingId"')
        .where('b."listingId" = ANY(:listingIds)', { listingIds })
        .andWhere('i.status = :paid', { paid: InvoiceStatus.PAID })
        .setParameters({ listingIds, paid: InvoiceStatus.PAID })
        .getRawOne<{ total: number }>(),
    ]);

    const stats: ISellerFinanceStats = {
      thisMonthRevenue: Number(statsResult?.thisMonthRevenue ?? 0),
      pendingPayout: Number(statsResult?.pendingPayout ?? 0),
      platformCommission: Number(statsResult?.platformCommission ?? 0),
      lastPayoutDate: statsResult?.lastPayoutDate ?? null,
    };

    return {
      stats,
      total: Number(countResult?.total ?? 0),
      page,
      limit,
      payouts: rows.map((r) => ({
        periodKey: new Date(r.periodStart).toISOString().split('T')[0],
        periodStart: r.periodStart,
        periodEnd: r.periodEnd,
        grossRevenue: Number(r.grossRevenue),
        commission: Number(r.commission),
        netEarnings: Number(r.netEarnings),
        payoutDate: r.payoutDate,
        status: InvoiceStatus.PAID,
      })),
    };
  }

  async getSellerFinanceRecord(
    userId: string,
    periodStart: string,
  ): Promise<ISellerFinanceRecordResponse> {
    const seller = await this.userService.getSellerContext(userId);
    const period = new Date(periodStart);

    if (Number.isNaN(period.getTime())) {
      throw new AppException(
        'INVALID_PERIOD_START',
        'periodStart must be a valid date in YYYY-MM-DD format',
        HttpStatus.BAD_REQUEST,
      );
    }

    const aggregateQb = this.dataSource
      .createQueryBuilder()
      .from('invoice', 'i')
      .innerJoin('booking', 'b', 'b.id = i."bookingId"')
      .innerJoin('listing', 'l', 'l.id = b."listingId"')
      .leftJoin('booking_price_breakdown', 'pb', 'pb."bookingId" = b.id')
      .leftJoin('booking_payment', 'payment', 'payment."invoiceId" = i.id')
      .where('l."sellerId" = :sellerId', { sellerId: seller.id })
      .andWhere('i.status = :paid', { paid: InvoiceStatus.PAID })
      .andWhere(
        `DATE_TRUNC('month', i."periodStart") = DATE_TRUNC('month', CAST(:periodStart AS date))`,
        { periodStart },
      );

    const [aggregate, latestInvoice, paymentHistory] = await Promise.all([
      aggregateQb
        .clone()
        .select([
          `MIN(i."periodStart") AS "billingPeriodStart"`,
          `MAX(i."periodEnd") AS "billingPeriodEnd"`,
          `COALESCE(SUM(i."baseAmount"), 0) AS "storageCharges"`,
          `COALESCE(SUM(pb."handlingFees"), 0) AS "handlingFees"`,
          `COALESCE(SUM(i."totalDue"), 0) AS "total"`,
          `COALESCE(SUM(i."baseAmount"), 0) AS "grossAmount"`,
          `COALESCE(SUM(i."warehouseCommissionAmount"), 0) AS "commission"`,
          `COALESCE(SUM(i."baseAmount" - i."warehouseCommissionAmount"), 0) AS "netEarnings"`,
          `MAX(i."paidAt") AS "payoutDate"`,
          `MAX(payment."transactionId") AS "transactionId"`,
        ])
        .getRawOne<{
          billingPeriodStart: Date | null;
          billingPeriodEnd: Date | null;
          storageCharges: string;
          handlingFees: string;
          total: string;
          grossAmount: string;
          commission: string;
          netEarnings: string;
          payoutDate: Date | null;
          transactionId: string | null;
        }>(),

      aggregateQb
        .clone()
        .select([
          `i.id AS "invoiceId"`,
          `i."invoiceNumber" AS "invoiceNumber"`,
          `i.status AS "status"`,
          `COALESCE(business."legalName", CONCAT(owner."fName", ' ', owner."lName")) AS "customer"`,
        ])
        .innerJoin('buyer', 'buyer', 'buyer.id = b."buyerId"')
        .innerJoin('users', 'owner', 'owner.id = buyer."ownerId"')
        .leftJoin('business', 'business', 'business."buyerId" = buyer.id')
        .orderBy('i."paidAt"', 'DESC', 'NULLS LAST')
        .addOrderBy('i."createdAt"', 'DESC')
        .limit(1)
        .getRawOne<{
          invoiceId: string;
          invoiceNumber: string;
          status: InvoiceStatus;
          customer: string;
        }>(),

      aggregateQb
        .clone()
        .select([
          `TO_CHAR(i."periodStart", 'Mon YYYY') AS "period"`,
          `i."totalDue" AS "amount"`,
          `i.status AS "status"`,
        ])
        .orderBy('i."periodStart"', 'DESC')
        .getRawMany<{
          period: string;
          amount: string;
          status: InvoiceStatus;
        }>(),
    ]);

    if (!latestInvoice || !aggregate) {
      throw new AppException(
        'FINANCE_RECORD_NOT_FOUND',
        'Finance record not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const commission = Number(aggregate.commission ?? 0);
    const grossAmount = Number(aggregate.grossAmount ?? 0);
    const netEarnings = Number(aggregate.netEarnings ?? 0);
    const commissionRate =
      grossAmount > 0 ? Number(((commission / grossAmount) * 100).toFixed(2)) : 0;

    return {
      revenueBreakdown: {
        storageCharges: Number(aggregate.storageCharges ?? 0),
        handlingFees: Number(aggregate.handlingFees ?? 0),
        total: Number(aggregate.total ?? 0),
      },
      payoutInformation: {
        payoutDate: aggregate.payoutDate,
        payoutMethod: 'Bank Transfer',
        transactionId: aggregate.transactionId,
      },
      summary: {
        invoiceId: latestInvoice.invoiceId,
        invoiceNumber: latestInvoice.invoiceNumber,
        customer: latestInvoice.customer?.trim() || 'Unknown',
        status: latestInvoice.status,
      },
      quickInfo: {
        billingPeriodStart: aggregate.billingPeriodStart,
        billingPeriodEnd: aggregate.billingPeriodEnd,
        grossAmount,
        commission,
        netEarnings,
      },
      platformDeductions: {
        commissionRate,
        totalCommission: commission,
        netTransferAmount: netEarnings,
      },
      paymentHistory: paymentHistory.map((row) => ({
        period: row.period,
        amount: Number(row.amount),
        status: row.status,
      })),
    };
  }

  async billingOverview(
    userId: string,
    bookingId: string,
    dto: BillingOverviewQueryDto,
  ): Promise<BillingOverViewResponse> {
    const seller = await this.userService.getSellerContext(userId);
    const { page, limit, skip } = this.paginationService.getPagination(dto);

    const ownsBooking = await this.dataSource
      .createQueryBuilder()
      .select('1')
      .from('booking', 'b')
      .innerJoin('listing', 'l', 'l.id = b."listingId"')
      .where('b.id = :bookingId', { bookingId })
      .andWhere('l."sellerId" = :sellerId', { sellerId: seller.id })
      .getRawOne();

    if (!ownsBooking) {
      return { total: 0, page, limit, invoices: [] };
    }

    const [rows, countResult] = await Promise.all([
      this.dataSource
        .createQueryBuilder()
        .select([
          `i."paidAt"        AS "paidAt"`,
          `i."invoiceNumber" AS "invoiceNumber"`,
          `i."totalDue"      AS "amount"`,
          `i."status"        AS "status"`,
        ])
        .from('invoice', 'i')
        .where('i."bookingId" = :bookingId', { bookingId })
        .andWhere('i.status = :paid', { paid: InvoiceStatus.PAID })
        .orderBy('i."paidAt"', 'DESC')
        .limit(limit)
        .offset(skip)
        .getRawMany<{
          paidAt: Date;
          invoiceNumber: string;
          amount: string;
          status: InvoiceStatus;
        }>(),

      this.dataSource
        .createQueryBuilder()
        .select('COUNT(i.id)::int', 'total')
        .from('invoice', 'i')
        .where('i."bookingId" = :bookingId', { bookingId })
        .andWhere('i.status = :paid', { paid: InvoiceStatus.PAID })
        .getRawOne<{ total: number }>(),
    ]);

    return {
      total: Number(countResult?.total ?? 0),
      page,
      limit,
      invoices: rows.map((r) => ({
        paidAt: r.paidAt,
        invoiceNumber: r.invoiceNumber,
        amount: Number(r.amount),
        status: r.status,
      })),
    };
  }

  async sellerInvoiceHistory(
    userId: string,
    invoiceId: string,
    query: BookingQueryDto,
  ): Promise<IBuyerInvoiceHistoryResponse> {
    const seller = await this.userService.getSellerContext(userId);
    const { page, limit, skip } = this.paginationService.getPagination(query);

    const invoice = await this.invoiceService.findOwnedBySeller(
      invoiceId,
      seller.id,
    );

    if (!invoice) {
      throw new AppException(
        'INVOICE_NOT_FOUND',
        'Invoice not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const [invoices, total] = await this.invoiceService.findPaidByBooking(
      invoice.bookingId,
      skip,
      limit,
    );

    return {
      total,
      page,
      limit,
      invoices: invoices.map((inv) => ({
        paidAt: inv.paidAt,
        amount: Number(inv.totalDue),
        status: inv.status,
      })),
    };
  }

  async updateInvoiceOnApproval(
    bookingId: string,
    approvalDate: Date,
    frequency: BillingFrequency,
    newEndDate: Date,
    manager: EntityManager,
  ): Promise<void> {
    return this.invoiceService.updateOnApproval(
      bookingId,
      approvalDate,
      frequency,
      newEndDate,
      manager,
    );
  }
}
