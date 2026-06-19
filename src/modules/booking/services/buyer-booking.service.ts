import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { BookingEntity } from '../../../entities/bookings/booking.entity';

import { BookingQueryDto } from '../dtos/booking-history-query.dto';
import { AppException } from '../../../exceptions/app.exception';
import {
  IBookingResponse,
  IBuyerBookingResponse,
} from '../interfaces/booking-response.interface';
import { BookingMapper } from '../mapper/booking.mapper';
import { FetchBookingAnalyticsService } from './booking-analytics.service';
import { UserService } from '../../users/user.service';

import { PaginationService } from '../../common/pagination.service';
import { IBookingDetailResponse } from '../interfaces/booking-detail.interface';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import { FlxChargesService } from '../../payment/services/flx-charges.service';
import {
  HandlingStatus,
  HandlingType,
} from '../../../constants/enums/services.enum';
import { IActivityTimelineEvent } from '../interfaces/booking.interface';

@Injectable()
export class BuyerBookingService {
  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingRepo: Repository<BookingEntity>,

    private readonly AnalyticsService: FetchBookingAnalyticsService,
    private readonly userService: UserService,
    private readonly paginationService: PaginationService,
    private readonly dataSource: DataSource,
    private readonly flxChargesService: FlxChargesService,
  ) {}

  async getBuyerBookingDashboard(
    userId: string,
    query: BookingQueryDto,
  ): Promise<IBookingResponse> {
    const buyer = await this.userService.getBuyerContext(userId);
    const { page, limit, skip } = this.paginationService.getPagination(query);

    const baseQb = this.bookingRepo
      .createQueryBuilder('booking')
      .where('booking.buyerId = :buyerId', { buyerId: buyer.id })
      .andWhere('booking.status != :incomplete', {
        incomplete: BookingStatus.INCOMPLETE,
      });

    if (query.status) {
      baseQb.andWhere('booking.status = :status', { status: query.status });
    }
    if (query.startDate) {
      baseQb.andWhere('booking.startDate >= :startDate', {
        startDate: new Date(query.startDate),
      });
    }
    if (query.endDate) {
      baseQb.andWhere('booking.endDate <= :endDate', {
        endDate: new Date(query.endDate),
      });
    }

    const [total, rows, stats, charges] = await Promise.all([
      baseQb.clone().getCount(),
      baseQb
        .clone()
        .leftJoinAndSelect('booking.listing', 'listing')
        .orderBy('booking.createdAt', 'DESC')
        .skip(skip)
        .take(limit)
        .getMany(),
      this.AnalyticsService.BookingDashboardStats(buyer.id),
      this.flxChargesService.getCharges(),
    ]);

    return BookingMapper.toBookingHistoryResponse(
      rows,
      total,
      page,
      limit,
      stats,
      Number(charges.buyerCommissionRate ?? 0),
    );
  }

  async getBuyerBooking(
    userId: string,
    query: BookingQueryDto,
  ): Promise<IBuyerBookingResponse> {
    const buyer = await this.userService.getBuyerContext(userId);
    const { page, limit, skip } = this.paginationService.getPagination(query);

    const baseQb = this.bookingRepo
      .createQueryBuilder('booking')
      .where('booking.buyerId = :buyerId', { buyerId: buyer.id })
      .andWhere('booking.status != :incomplete', {
        incomplete: BookingStatus.INCOMPLETE,
      })
      .andWhere('booking.status != :rejected', {
        rejected: BookingStatus.REJECTED,
      });

    if (query.status) {
      baseQb.andWhere('booking.status = :status', { status: query.status });
    }
    if (query.startDate) {
      baseQb.andWhere('booking.startDate >= :startDate', {
        startDate: new Date(query.startDate),
      });
    }
    if (query.endDate) {
      baseQb.andWhere('booking.endDate <= :endDate', {
        endDate: new Date(query.endDate),
      });
    }

    const [total, rows, stats, charges] = await Promise.all([
      baseQb.clone().getCount(),
      baseQb
        .clone()
        .leftJoinAndSelect('booking.listing', 'listing')
        .orderBy('booking.createdAt', 'DESC')
        .skip(skip)
        .take(limit)
        .getMany(),
      this.AnalyticsService.fetchBookingStats(buyer.id),
      this.flxChargesService.getCharges(),
    ]);

    return BookingMapper.toBuyerBookingResponse(
      rows,
      total,
      page,
      limit,
      stats,
      Number(charges.buyerCommissionRate ?? 0),
    );
  }

  async getBookingDetail(
    userId: string,
    bookingId: string,
  ): Promise<IBookingDetailResponse> {
    const buyer = await this.userService.getBuyerContext(userId);

    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId, buyerId: buyer.id },
      relations: [
        'listing',
        'listing.images',
        'priceBreakdown',
        'invoices',
        'billingPlan',
        'inventory',
      ],
    });

    if (!booking) {
      throw new AppException(
        'BOOKING_NOT_FOUND',
        'Booking not found',
        HttpStatus.NOT_FOUND,
      );
    }

    return BookingMapper.toBookingDetailItem(booking);
  }
  async downloadContract(userId: string, bookingId: string): Promise<string> {
    const buyer = await this.userService.getBuyerContext(userId);

    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId, buyerId: buyer.id },
      relations: [
        'listing',
        'priceBreakdown',
        'billingPlan',
        'buyer',
        'buyer.owner',
      ],
    });

    if (!booking) {
      throw new AppException(
        'BOOKING_NOT_FOUND',
        'Booking not found',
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

  async timeLineActivity(
    userId: string,
    bookingId: string,
  ): Promise<IActivityTimelineEvent[]> {
    const buyer = await this.userService.getBuyerContext(userId);

    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId, buyerId: buyer.id },
      select: { id: true, startDate: true },
    });

    if (!booking) {
      throw new AppException(
        'BOOKING_NOT_FOUND',
        'Booking not found or access denied',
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
