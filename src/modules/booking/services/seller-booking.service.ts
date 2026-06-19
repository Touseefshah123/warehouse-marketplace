import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  FindOptionsWhere,
  In,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';

import { BookingEntity } from '../../../entities/bookings/booking.entity';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import {
  IBookingActionResponse,
  IBookingRequestsResponse,
  IListingBookingResponse,
  IListingBookingDetailResponse,
} from '../interfaces/booking.interface';
import { AppException } from '../../../exceptions/app.exception';
import { BookingQueryDto } from '../dtos/booking-history-query.dto';
import { BookingAnalyticsService } from './seller-booking-analytics.service';
import { UserService } from '../../users/user.service';
import { PaginationService } from '../../common/pagination.service';
import { ListingHelperService } from '../../listing/services/listing-helper.service';
import {
  BookingMapper,
  calcDurationMonths,
  resolveBookingDisplayStatus,
} from '../mapper/booking.mapper';
import { FlxChargesService } from '../../payment/services/flx-charges.service';
import { BillingService } from './billing-plan.service';
import { SellerFinanceService } from '../../payment/services/seller-finance.service';
import {
  HandlingStatus,
  HandlingType,
} from '../../../constants/enums/services.enum';
import { IActivityTimelineEvent } from '../interfaces/booking.interface';
import { DateService } from '../../common/date.service';
import { bookingNotifyGateway } from '../../sockets/gateways/bookingNotify.gateway';

@Injectable()
export class SellerBookingService {
  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingRepo: Repository<BookingEntity>,
    private readonly bookingAnalyticsService: BookingAnalyticsService,
    private readonly userService: UserService,
    private readonly paginationService: PaginationService,
    private readonly listingHelper: ListingHelperService,
    private readonly flxChargesService: FlxChargesService,
    private readonly billingService: BillingService,
    private readonly sellerFinanceService: SellerFinanceService,
    private readonly dataSource: DataSource,
    private readonly dateService: DateService,
    private readonly gateway: bookingNotifyGateway,
  ) {}

  private async applyApprovalDates(
    bookingId: string,
    originalStart: Date,
    originalEnd: Date,
  ): Promise<void> {
    const originalDurationMs =
      new Date(originalEnd).getTime() - new Date(originalStart).getTime();
    const approvalDate = this.dateService.startOfToday();
    const newEndDate = new Date(approvalDate.getTime() + originalDurationMs);

    await this.dataSource.transaction(async (manager) => {
      await manager.update(BookingEntity, bookingId, {
        status: BookingStatus.IN_PROGRESS,
        startDate: approvalDate,
        endDate: newEndDate,
      });

      const frequency = await this.billingService.updateOnApproval(
        bookingId,
        approvalDate,
        manager,
      );

      if (frequency) {
        await this.sellerFinanceService.updateInvoiceOnApproval(
          bookingId,
          approvalDate,
          frequency,
          newEndDate,
          manager,
        );
      }
    });
  }

  private readonly statusActionLabel: Partial<Record<BookingStatus, string>> = {
    [BookingStatus.IN_PROGRESS]: 'accepted',
    [BookingStatus.REJECTED]: 'declined',
  };

  async getBookingRequests(
    userId: string,
    query: BookingQueryDto,
  ): Promise<IBookingRequestsResponse> {
    const seller = await this.userService.getSellerContext(userId);
    const { limit, skip } = this.paginationService.getPagination(query);

    const listingIds = await this.listingHelper.getSellerListingIds(seller.id);
    const { count: publishedListingsCount } =
      await this.listingHelper.getPublishedListings(seller.id);

    const where: FindOptionsWhere<BookingEntity> = {
      listingId: listingIds.length ? In(listingIds) : undefined,
      status: query.status ?? BookingStatus.UPCOMING,
      ...(query.startDate && {
        startDate: MoreThanOrEqual(new Date(query.startDate)),
      }),
      ...(query.endDate && {
        endDate: LessThanOrEqual(new Date(query.endDate)),
      }),
    };

    const [bookings, stats] = await Promise.all([
      this.bookingRepo.find({
        where,
        relations: ['buyer', 'buyer.owner', 'listing'],
        select: {
          id: true,
          storageType: true,
          numberOfPallets: true,
          startDate: true,
          endDate: true,
          status: true,
          createdAt: true,
          buyer: { owner: { fName: true, lName: true } },
          listing: { location: true },
        },
        order: { createdAt: 'DESC' },
        take: limit,
        skip,
      }),
      this.bookingAnalyticsService.getSellerBookingStats(seller.id, listingIds),
    ]);

    return {
      stats: {
        ...stats,
        publishedListingsCount,
      },
      bookings: bookings.map((b) => ({
        id: b.id,
        customerName:
          [b.buyer?.owner?.fName, b.buyer?.owner?.lName]
            .filter(Boolean)
            .join(' ') || 'Unknown',
        location: b.listing.location,
        storageType: b.storageType,
        numberOfPallets: b.numberOfPallets,
        startDate: b.startDate,
        endDate: b.endDate,
        status: b.status,
        createdAt: b.createdAt,
      })),
    };
  }

  async getListingBooking(
    userId: string,
    dto: BookingQueryDto,
  ): Promise<IListingBookingResponse> {
    const seller = await this.userService.getSellerContext(userId);
    const { page, limit, skip } = this.paginationService.getPagination(dto);

    const listingIds = await this.listingHelper.getSellerListingIds(seller.id);

    const [[bookings, total], stats, charges] = await Promise.all([
      this.bookingRepo.findAndCount({
        where: {
          listingId: listingIds.length ? In(listingIds) : undefined,
          status: BookingStatus.IN_PROGRESS,
        },
        relations: ['listing', 'buyer', 'buyer.owner', 'buyer.business'],
        select: {
          id: true,
          listingId: true,
          storageType: true,
          startDate: true,
          endDate: true,
          numberOfPallets: true,
          createdAt: true,
          status: true,
          listing: { pricePerPalletePerMonth: true },
          buyer: {
            business: { legalName: true },
            owner: { fName: true, lName: true },
          },
        },
        skip,
        take: limit,
        order: { createdAt: 'DESC' },
      }),
      this.bookingAnalyticsService.getSellerBookingStats(seller.id, listingIds),
      this.flxChargesService.getCharges(),
    ]);

    const warehouseRetentionRate =
      1 - Number(charges.warehouseCommissionRate ?? 0) / 100;

    return {
      stats: {
        pendingRequests: stats.pendingRequests,
        activeContracts: stats.activeContracts,
        expiringSoon: stats.expiringSoon,
        monthlyRevenue: stats.thisMonthEarnings,
      },
      total,
      page,
      limit,
      bookings: bookings.map((b) => ({
        id: b.id,
        customer:
          b.buyer?.business?.legalName ||
          [b.buyer?.owner?.fName, b.buyer?.owner?.lName]
            .filter(Boolean)
            .join(' ') ||
          'Unknown',
        storageType: b.storageType,
        numberOfPallets: b.numberOfPallets,
        startDate: b.startDate,
        endDate: b.endDate,
        durationMonths: calcDurationMonths(b.startDate, b.endDate),
        // seller net = gross price minus FLX warehouse commission
        monthlyRevenue: parseFloat(
          (
            b.numberOfPallets *
            (b.listing?.pricePerPalletePerMonth ?? 0) *
            warehouseRetentionRate
          ).toFixed(2),
        ),
        status: b.status,
        displayStatus: resolveBookingDisplayStatus(b.endDate),
      })),
    };
  }

  async getListingBookingDetail(
    userId: string,
    bookingId: string,
  ): Promise<IListingBookingDetailResponse> {
    const seller = await this.userService.getSellerContext(userId);
    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId, listing: { sellerId: seller.id } },
      relations: ['listing', 'inventory'],
      select: {
        id: true,
        numberOfPallets: true,
        startDate: true,
        endDate: true,
        storageType: true,
        status: true,
        listing: {
          sellerId: true,
          totalPaletteCapacity: true,
          pricePerPalletePerMonth: true,
          longTermDiscountsPercentage: true,
        },
        inventory: { quantity: true },
      },
    });

    if (!booking) {
      throw new AppException(
        'BOOKING_NOT_FOUND',
        'Booking not found or access denied',
        HttpStatus.NOT_FOUND,
      );
    }

    return BookingMapper.toListingBookingDetail(booking);
  }

  async acceptBooking(
    userId: string,
    bookingId: string,
  ): Promise<IBookingActionResponse> {
    const seller = await this.userService.getSellerContext(userId);

    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId, listing: { sellerId: seller.id } },
      relations: ['listing'],
      select: {
        id: true,
        status: true,
        listingId: true,
        startDate: true,
        endDate: true,
        listing: { sellerId: true },
      },
    });

    if (!booking) {
      throw new AppException(
        'BOOKING_NOT_FOUND',
        'Booking not found or access denied',
        HttpStatus.NOT_FOUND,
      );
    }

    if (booking.status !== BookingStatus.UPCOMING) {
      throw new AppException(
        'BOOKING_INVALID_STATUS',
        `Booking is ${booking.status}. Only UPCOMING bookings can be accepted`,
        HttpStatus.BAD_REQUEST,
      );
    }

    await this.applyApprovalDates(
      bookingId,
      booking.startDate,
      booking.endDate,
    );

    const listingIds = await this.listingHelper.getSellerListingIds(seller.id);
    const [stats, finance] = await Promise.all([
      this.bookingAnalyticsService.getSellerBookingStats(seller.id, listingIds),
      this.sellerFinanceService.getFinanceOverview(userId),
    ]);
    this.gateway.emitDashboards(seller.id, { stats, finance });

    return { message: 'Booking accepted successfully', bookingId };
  }

  async declineBooking(
    userId: string,
    bookingId: string,
  ): Promise<IBookingActionResponse> {
    return this.updateBookingStatus(userId, bookingId, BookingStatus.REJECTED);
  }

  private async updateBookingStatus(
    userId: string,
    bookingId: string,
    newStatus: BookingStatus,
  ): Promise<IBookingActionResponse> {
    const action = this.statusActionLabel[newStatus] ?? newStatus.toLowerCase();
    const seller = await this.userService.getSellerContext(userId);

    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId, listing: { sellerId: seller.id } },
      relations: ['listing'],
      select: {
        id: true,
        status: true,
        listingId: true,
        listing: { sellerId: true },
      },
    });

    if (!booking) {
      throw new AppException(
        'BOOKING_NOT_FOUND',
        'Booking not found or access denied',
        HttpStatus.NOT_FOUND,
      );
    }

    if (booking.status !== BookingStatus.UPCOMING) {
      throw new AppException(
        'BOOKING_INVALID_STATUS',
        `Booking is ${booking.status}. Only UPCOMING bookings can be ${action}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    await this.bookingRepo.update(bookingId, { status: newStatus });

    const listingIds = await this.listingHelper.getSellerListingIds(seller.id);
    const [stats, finance] = await Promise.all([
      this.bookingAnalyticsService.getSellerBookingStats(seller.id, listingIds),
      this.sellerFinanceService.getFinanceOverview(userId),
    ]);
    this.gateway.emitDashboards(seller.id, { stats, finance });

    return { message: `Booking ${action} successfully`, bookingId };
  }
  async downloadContract(userId: string, bookingId: string): Promise<string> {
    const seller = await this.userService.getSellerContext(userId);

    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId, listing: { sellerId: seller.id } },
      relations: [
        'listing',
        'inventory',
        'invoices',
        'priceBreakdown',
        'billingPlan',
        'buyer',
        'buyer.owner',
        'buyer.business',
      ],
    });

    if (!booking) {
      throw new AppException(
        'BOOKING_NOT_FOUND',
        'Booking not found or access denied',
        HttpStatus.NOT_FOUND,
      );
    }

    const fmt = (d: Date | null | undefined) =>
      d ? new Date(d).toISOString().split('T')[0] : 'N/A';

    const rows: string[][] = [
      ['FLX STORAGE CONTRACT'],
      [],
      ['CONTRACT REFERENCE', booking.id],
      ['GENERATED ON', fmt(new Date())],
      ['STATUS', booking.status],
      [],
      ['-- PARTIES --'],
      [
        'Buyer Name',
        `${booking.buyer?.owner?.fName ?? ''} ${booking.buyer?.owner?.lName ?? ''}`.trim() ||
          'N/A',
      ],
      ['Buyer Email', booking.buyer?.owner?.email ?? 'N/A'],
      ['Warehouse Location', booking.listing?.location ?? 'N/A'],
      ['Facility Details', booking.listing?.aboutFacility ?? 'N/A'],
      [],
      ['-- BOOKING TERMS --'],
      ['Storage Type', booking.storageType],
      ['Allocated Pallets', String(booking.numberOfPallets)],
      ['Start Date', fmt(booking.startDate)],
      ['End Date', fmt(booking.endDate)],
      ['Fragile Goods', booking.isFragile ? 'Yes' : 'No'],
      ['Temperature Sensitive', booking.isTemperatureSensitive ? 'Yes' : 'No'],
      [
        'Agreed to Warehouse Rules',
        booking.agreedToWarehouseRules ? 'Yes' : 'No',
      ],
      [
        'Agreed to Cancellation Policy',
        booking.agreedToCancellationPolicy ? 'Yes' : 'No',
      ],
      [],
      ['-- PRICING BREAKDOWN --'],
      [
        'Rate per Pallet / Month',
        `SAR ${Number(booking.priceBreakdown?.ratePerPallet ?? 0).toFixed(2)}`,
      ],
      [
        'Monthly Cost',
        `SAR ${Number(booking.priceBreakdown?.monthlyCost ?? 0).toFixed(2)}`,
      ],
      [
        'Duration (Months)',
        String(Number(booking.priceBreakdown?.durationMonths ?? 0).toFixed(2)),
      ],
      [
        'Handling Fees',
        `SAR ${Number(booking.priceBreakdown?.handlingFees ?? 0).toFixed(2)}`,
      ],
      [
        'Subtotal',
        `SAR ${Number(booking.priceBreakdown?.subtotal ?? 0).toFixed(2)}`,
      ],
      [
        'Due Now',
        `SAR ${Number(booking.priceBreakdown?.dueNow ?? 0).toFixed(2)}`,
      ],
      [],
      ['-- BILLING --'],
      ['Billing Frequency', booking.billingPlan?.frequency ?? 'N/A'],
      ['Next Billing Date', fmt(booking.billingPlan?.nextBillingDate)],
      ['Billing State', booking.billingState],
    ];

    return rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n');
  }
  async activityTimeLine(
    userId: string,
    bookingId: string,
  ): Promise<IActivityTimelineEvent[]> {
    const seller = await this.userService.getSellerContext(userId);

    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId, listing: { sellerId: seller.id } },
      relations: ['listing'],
      select: { id: true, startDate: true, listing: { sellerId: true } },
    });

    if (!booking) {
      throw new AppException(
        'BOOKING_NOT_FOUND',
        'Booking not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const [firstInbound, firstInvoice] = await Promise.all([
      this.dataSource
        .createQueryBuilder()
        .select('im."lastInventoryUpdate"', 'receivedAt')
        .from('inventory_meta', 'im')
        .where('im."bookingId" = :bookingId', { bookingId })
        .andWhere('im."handlingType" = :type', { type: HandlingType.INBOUND })
        .andWhere('im."handlingStatus" = :status', {
          status: HandlingStatus.RECIEVED,
        })
        .orderBy('im."lastInventoryUpdate"', 'ASC')
        .limit(1)
        .getRawOne<{ receivedAt: Date }>(),

      this.dataSource
        .createQueryBuilder()
        .select('i."createdAt"', 'createdAt')
        .from('invoice', 'i')
        .where('i."bookingId" = :bookingId', { bookingId })
        .orderBy('i."createdAt"', 'ASC')
        .limit(1)
        .getRawOne<{ createdAt: Date }>(),
    ]);

    const timeline: IActivityTimelineEvent[] = [];

    if (booking.startDate) {
      timeline.push({ date: booking.startDate, event: 'Booking activated' });
    }
    if (firstInbound) {
      timeline.push({
        date: firstInbound.receivedAt,
        event: 'First inbound received',
      });
    }
    if (firstInvoice) {
      timeline.push({
        date: firstInvoice.createdAt,
        event: 'Invoice generated',
      });
    }

    return timeline.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
  }
}
