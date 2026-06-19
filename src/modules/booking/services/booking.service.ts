import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, EntityManager, Repository } from 'typeorm';
import { AppException } from '../../../exceptions/app.exception';
import { ACTIVE_STATUSES } from '../../../constants/enums/booking-status-groups';
import { BookingEntity } from '../../../entities/bookings/booking.entity';
import { ListingEntity } from '../../../entities/seller/listing.entity';

import { BookingQueryDto } from '../dtos/booking-history-query.dto';
import { CreateBookingDto } from '../dtos/create-booking.dto';

import { IBookingListResponse } from '../interfaces/booking-response.interface';
import { ICreateBookingResponse } from '../interfaces/booking.interface';
import { IBookingDetail } from '../interfaces/booking-detail.interface';
import { BookingMapper } from '../mapper/booking.mapper';
import { PaymentDetailService } from './booking-payment.service';
import { FetchBookingAnalyticsService } from './booking-analytics.service';
import { UserService } from '../../users/user.service';
import { TransactionService } from '../../common/transaction-manager.service';
import { PaginationService } from '../../common/pagination.service';
import { ShipmentService } from '../../../modules/shipments/services/shipment.service';
import { InventoryService } from '../../../modules/inventory/services/inventory.service';
import { HandlingType } from '../../../constants/enums/services.enum';
import { inventoryInterface } from '../../../modules/inventory/interfaces/inventory.interface';
import { ListingHelperService } from '../../../modules/listing/services/listing-helper.service';
import { BuyerTypes } from '../../../constants/enums/buyer-types.enum';
import { ConfigService } from '@nestjs/config';
import { FlxChargesService } from '../../../modules/payment/services/flx-charges.service';
import { BillingService } from './billing-plan.service';
import { BillingCycleDays } from '../../../constants/enums/payment-method.enum';
import { BillingFrequency } from '../../../constants/enums/payment-method.enum';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingRepo: Repository<BookingEntity>,

    private readonly paymentService: PaymentDetailService,
    private readonly statsService: FetchBookingAnalyticsService,
    private readonly userService: UserService,
    private readonly paginationService: PaginationService,
    private readonly tx: TransactionService,
    private readonly shipmentService: ShipmentService,
    private readonly inventoryService: InventoryService,
    private readonly listingHelper: ListingHelperService,
    private readonly configService: ConfigService,
    private readonly billingService: BillingService,
    private readonly flxChargesService: FlxChargesService,
  ) {}
  private async createInventories(
    dto: CreateBookingDto,
    bookingId: string,
    manager: EntityManager,
  ): Promise<inventoryInterface[]> {
    const inventories: inventoryInterface[] = [];
    const payload = {
      bookingId,
      inventoryCategory: dto.inventoryCategory,
      skuReferenceNumber: dto.skuReferenceNumber,
      // Inventory movement quantity should reflect the booked pallet count.
      quantity: dto.numberOfPallets,
      batchNumber: dto.batchNumber,
      expiryDate: dto.expiryDate,
      specialHandling: dto.specialHandling,
      handlingStatus: dto.handlingStatus,
    };

    if (dto.requiresInboundHandling && dto.expectedInboundDate) {
      inventories.push(
        await this.inventoryService.createInventory(
          { ...payload, handlingType: HandlingType.INBOUND },
          manager,
        ),
      );
    }

    if (dto.requiresOutboundHandling && dto.expectedOutboundDate) {
      inventories.push(
        await this.inventoryService.createInventory(
          { ...payload, handlingType: HandlingType.OUTBOUND },
          manager,
        ),
      );
    }

    return inventories;
  }

  private attachExpectedDatesToInventories(
    dto: CreateBookingDto,
    inventories: inventoryInterface[],
  ) {
    return inventories.map((inventory) => ({
      ...inventory,
      expectedDate:
        inventory.handlingType === HandlingType.INBOUND
          ? dto.expectedInboundDate
            ? new Date(dto.expectedInboundDate)
            : undefined
          : dto.expectedOutboundDate
            ? new Date(dto.expectedOutboundDate)
            : undefined,
    }));
  }

  private validateBookingDates(
    listing: ListingEntity,
    start: Date,
    end: Date,
  ): number {
    const availabilityStart = new Date(listing.availabilityStartDate!);
    const availabilityEnd = new Date(listing.availabilityEndDate!);
    const toDateStr = (d: Date) => d.toISOString().split('T')[0];
    if (
      toDateStr(start) < toDateStr(availabilityStart) ||
      toDateStr(end) > toDateStr(availabilityEnd)
    ) {
      throw new AppException(
        'DATES_OUT_OF_AVAILABILITY',
        'Booking dates must be within listing availability window',
        HttpStatus.BAD_REQUEST,
      );
    }

    const durationInDays = Math.round(
      (Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) -
        Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) /
        (1000 * 60 * 60 * 24),
    );
    if (durationInDays < listing.minimumDurationInNumberOfDays!) {
      throw new AppException(
        'BELOW_MINIMUM_DURATION',
        `Minimum booking duration is ${listing.minimumDurationInNumberOfDays} days`,
        HttpStatus.BAD_REQUEST,
      );
    }

    return durationInDays;
  }

  private validateHandlingDates(
    dto: CreateBookingDto,
    start: Date,
    end: Date,
  ): void {
    const inbound = dto.expectedInboundDate
      ? new Date(dto.expectedInboundDate)
      : null;
    const outbound = dto.expectedOutboundDate
      ? new Date(dto.expectedOutboundDate)
      : null;

    if (inbound && inbound < start) {
      throw new AppException(
        'INVALID_INBOUND_DATE',
        'Expected inbound date cannot be before the booking start date',
        HttpStatus.BAD_REQUEST,
      );
    }
    if (outbound && outbound > end) {
      throw new AppException(
        'INVALID_OUTBOUND_DATE',
        'Expected outbound date cannot be after the booking end date',
        HttpStatus.BAD_REQUEST,
      );
    }
    if (inbound && outbound && inbound > outbound) {
      throw new AppException(
        'INVALID_HANDLING_DATES',
        'Expected inbound date cannot be after the expected outbound date',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  private async getOverlappingBookedPallets(
    listingId: string,
    start: Date,
    end: Date,
  ): Promise<number> {
    const raw = await this.bookingRepo
      .createQueryBuilder('booking')
      .select('COALESCE(SUM(booking.numberOfPallets), 0)', 'booked')
      .where('booking.listingId = :listingId', { listingId })
      .andWhere('booking.status IN (:...activeStatuses)', {
        activeStatuses: ACTIVE_STATUSES,
      })
      .andWhere('booking.startDate < :endDate', { endDate: end })
      .andWhere('booking.endDate > :startDate', { startDate: start })
      .getRawOne<{ booked: string }>();

    return Number(raw?.booked ?? 0);
  }

  private async validateCapacityPreCheck(
    listing: ListingEntity,
    numberOfPallets: number,
    start: Date,
    end: Date,
  ): Promise<void> {
    const overlapping = await this.getOverlappingBookedPallets(
      listing.id,
      start,
      end,
    );
    const remaining = listing.availablePaletteCapacity! - overlapping;
    if (numberOfPallets > remaining) {
      throw new AppException(
        'INSUFFICIENT_CAPACITY',
        `Not enough capacity. Remaining: ${remaining}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  private async lockListingAndVerifyCapacity(
    manager: EntityManager,
    listingId: string,
    availableCapacity: number,

    numberOfPallets: number,
    start: Date,
    end: Date,
  ): Promise<void> {
    const listing = await this.listingHelper.getListing(manager, listingId);
    const overlap = await manager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .select(
        'COALESCE(SUM(booking.numberOfPallets) FILTER (WHERE booking.status IN (:...activeStatuses)), 0)',
        'booked',
      )

      .where('booking.listingId = :listingId', { listingId })
      .andWhere('booking.startDate < :endDate', { endDate: end })
      .andWhere('booking.endDate > :startDate', { startDate: start })
      .setParameter('activeStatuses', ACTIVE_STATUSES)
      .getRawOne<{ booked: string }>();

    const lockedRemaining = availableCapacity - Number(overlap?.booked ?? 0);
    if (numberOfPallets > lockedRemaining) {
      throw new AppException(
        'INSUFFICIENT_CAPACITY',
        `Not enough capacity. Remaining: ${lockedRemaining}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  private async individualBookingLimit(
    buyerId: string,
    buyerType: BuyerTypes,
  ): Promise<void> {
    if (buyerType !== BuyerTypes.INDIVIDUAL) return;

    const limit = this.configService.get<number>('INDIVIDUAL_BOOKING_LIMIT', 5);
    const activeWarehouseCount = await this.bookingRepo
      .createQueryBuilder('booking')
      .select('COUNT(DISTINCT booking.listingId)', 'count')
      .where('booking.buyerId = :buyerId', { buyerId })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: ACTIVE_STATUSES,
      })
      .getRawOne<{ count: string }>()
      .then((r) => Number(r?.count ?? 0));

    if (activeWarehouseCount >= limit) {
      throw new AppException(
        'INDIVIDUAL_BOOKING_LIMIT_REACHED',
        `Individual buyers can book a maximum of ${limit} warehouses at a time`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  async create(
    dto: CreateBookingDto,
    userId: string,
  ): Promise<ICreateBookingResponse> {
    const [buyer, listing] = await Promise.all([
      this.userService.getBuyerContext(userId),
      this.listingHelper.getPublishedListing(dto.listingId),
    ]);

    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);

    await this.individualBookingLimit(buyer.id, buyer.type);

    this.listingHelper.validateListingRules(
      dto.numberOfPallets,
      dto.storageType,
      listing,
    );
    const durationInDays = this.validateBookingDates(listing, start, end);
    this.validateHandlingDates(dto, start, end);

    await this.validateCapacityPreCheck(
      listing,
      dto.numberOfPallets,
      start,
      end,
    );

    const [totalHandlingFees, charges] = await Promise.all([
      this.listingHelper.getHandlingFees(
        listing.id,
        dto.requiresInboundHandling,
        dto.requiresOutboundHandling,
      ),
      this.flxChargesService.getCharges(),
    ]);

    const result = await this.tx.run(async (manager) => {
      await this.lockListingAndVerifyCapacity(
        manager,
        listing.id,
        listing.availablePaletteCapacity!,

        dto.numberOfPallets,
        start,
        end,
      );

      const payload: DeepPartial<BookingEntity> = {
        buyerId: buyer.id,
        listingId: listing.id,
        storageType: dto.storageType,
        numberOfPallets: dto.numberOfPallets,
        startDate: start,
        endDate: end,
        // inventoryCategory: dto.inventoryCategory,
        // skuReferenceNumber: dto.skuReferenceNumber ?? undefined,
        isFragile: dto.isFragile,
        isTemperatureSensitive: dto.isTemperatureSensitive,

        agreedToWarehouseRules: dto.agreedToWarehouseRules,
        agreedToCancellationPolicy: dto.agreedToCancellationPolicy,
      };

      const booking = manager.create(BookingEntity, payload);
      const savedBooking = await manager.save(booking);

      const inventories = await this.createInventories(
        dto,
        savedBooking.id,
        manager,
      );
      const billing = await this.billingService.createPlan(
        booking.id,
        dto.billingFrequency,
        start,
        manager,
      );
      const breakdown = await this.paymentService.calculateAndSaveBreakdown(
        {
          bookingId: savedBooking.id,

          durationInDays,
          startDate: start,
          endDate: end,
          pricePerPallet: listing.pricePerPalletePerMonth!,
          numberOfPallets: dto.numberOfPallets,
          billingFrequency: billing.frequency,
          buyerCommissionRate: charges.buyerCommissionRate ?? 0,
          requiresInboundHandling: dto.requiresInboundHandling,
          inboundHandlingFee: listing.inboundHandlingFee,
          requiresOutboundHandling: dto.requiresOutboundHandling,
          outboundHandlingFee: listing.outboundHandlingFee,
          handlingFees: totalHandlingFees,
          minimumVolumeDiscount: listing.minimumVolumeDiscount,
          volumeDiscountsPercentage: listing.volumeDiscountsPercentage,
          maximumDurationDiscount: listing.maximumDurationDiscount,
          longTermDiscountsPercentage: listing.longTermDiscountsPercentage,
        },
        manager,
      );

      return { savedBooking, inventories, breakdown };
    });

    const inventoriesWithExpectedDates = this.attachExpectedDatesToInventories(
      dto,
      result.inventories,
    );

    const ratePerPallet = Number(result.breakdown.ratePerPallet);
    const dailyRate = ratePerPallet / BillingCycleDays.MONTHLY;
    const pallets = result.savedBooking.numberOfPallets;
    const commissionMultiplier =
      1 + Number(charges.buyerCommissionRate ?? 0) / 100;
    const cycleDaysMap: Record<BillingFrequency, number> = {
      [BillingFrequency.DAILY]: BillingCycleDays.DAILY,
      [BillingFrequency.WEEKLY]: BillingCycleDays.WEEKLY,
      [BillingFrequency.MONTHLY]: BillingCycleDays.MONTHLY,
      [BillingFrequency.FULL]: durationInDays,
    };
    const cycleDays =
      cycleDaysMap[dto.billingFrequency] ?? BillingCycleDays.MONTHLY;
    const cycleAmount = parseFloat(
      (pallets * dailyRate * cycleDays * commissionMultiplier).toFixed(2),
    );

    return BookingMapper.toCreateBookingResponse(
      result.savedBooking,
      {
        ratePerPallet,
        monthlyCost: Number(result.breakdown.monthlyCost),
        durationMonths: result.breakdown.durationMonths,
        handlingFees: Number(result.breakdown.handlingFees),
        discountAmount: Number(result.breakdown.discountAmount),
        subtotal: Number(result.breakdown.subtotal),
        dueNow: Number(result.breakdown.dueNow),
        billingFrequency: dto.billingFrequency,
        cycleAmount,
      },
      result.inventories[0] ?? null,
      inventoriesWithExpectedDates,
    );
  }

  async getAll(query: BookingQueryDto): Promise<IBookingListResponse> {
    const { page, limit, skip } = this.paginationService.getPagination(query);

    const baseQb = this.bookingRepo.createQueryBuilder('booking');

    if (query.status) {
      baseQb.where('booking.status = :status', { status: query.status });
    }

    const [total, rows, stats] = await Promise.all([
      baseQb.clone().getCount(),
      baseQb
        .clone()
        .leftJoinAndSelect('booking.listing', 'listing')
        .orderBy('booking.createdAt', 'DESC')
        .skip(skip)
        .take(limit)
        .getMany(),
      this.statsService.fetchGlobalStats(),
    ]);

    return BookingMapper.toAdminBookingResponse(
      rows,
      total,
      page,
      limit,
      stats,
    );
  }

  async getPaymentBreakdown(
    bookingId: string,
    userId: string,
  ): Promise<IBookingDetail> {
    const [buyer, booking] = await Promise.all([
      this.userService.getBuyerContext(userId),
      this.bookingRepo.findOne({
        where: { id: bookingId },
        relations: ['listing', 'priceBreakdown', 'inventory'],
      }),
    ]);

    if (!booking || booking.buyerId !== buyer.id) {
      throw new AppException(
        'BOOKING_NOT_FOUND',
        'Booking not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const inventories = booking.inventory ?? [];
    const inventorySummary = {
      requiresInboundHandling: inventories.some(
        (i) => i.handlingType === HandlingType.INBOUND,
      ),
      requiresOutboundHandling: inventories.some(
        (i) => i.handlingType === HandlingType.OUTBOUND,
      ),
    };

    return BookingMapper.toBookingDetail(
      booking,
      inventorySummary,
      inventories[0] ?? null,
      inventories,
    );
  }
}
