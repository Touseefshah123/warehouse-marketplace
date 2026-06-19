import { Injectable, HttpStatus, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ListingEntity } from '../../../entities/seller/listing.entity';
import { BookingEntity } from '../../../entities/bookings/booking.entity';
import { PaginationService } from '../../common/pagination.service';
import {
  IGroupedDraftListingResponse,
  IListing,
  IPaginatedListingResponse,
} from '../types/interfaces/listing.interfaces';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import { ListingMapper } from '../mapping/list-draft-mapper';
import { ListMapper } from '../mapping/list.mapper';
import { ListingHelperService } from './listing-helper.service';
import { PaginationDto } from '../dtos/listingPagination.dto';
import { UserService } from '../../users/user.service';
import { AppException } from '../../../exceptions/app.exception';
import {
  ISellerListingResponse,
  utilizationResponse,
  financeResponse,
} from '../types/interfaces/response-interface';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import { InvoiceStatus } from '../../../constants/enums/payment-method.enum';
import { DateService } from '../../common/date.service';
import { DataSource } from 'typeorm';
import { SellerListingMapper } from '../mapping/seller-listing.mapper';
import { SellerListingDetailsDto } from '../responses/dtos/sellerListingDetails.response.dto';
@Injectable()
export class SellerListingService {
  constructor(
    @InjectRepository(ListingEntity)
    private readonly listingRepo: Repository<ListingEntity>,

    private readonly dataSource: DataSource,
    private readonly listingHelperService: ListingHelperService,
    private readonly userService: UserService,
    private readonly paginationService: PaginationService,
    private readonly dateService: DateService,
  ) {}

  private async getListing(
    sellerId: string,
    pagination: PaginationDto,
  ): Promise<ISellerListingResponse> {
    const { page, limit, skip } =
      this.paginationService.getPagination(pagination);
    const where = { sellerId };

    const [data, total, stats] = await Promise.all([
      this.listingRepo
        .createQueryBuilder('l')
        .leftJoinAndSelect('l.bookings', 'b', 'b.status = :status', {
          status: BookingStatus.IN_PROGRESS,
        })
        .where('l.sellerId = :sellerId', { sellerId })
        .orderBy('l.createdAt', 'DESC')
        .take(limit)
        .skip(skip)
        .getMany(),

      this.listingRepo.count({ where }),

      this.listingRepo
        .query(
          `
    SELECT
      COUNT(CASE WHEN l."isPublished" = true THEN 1 END)::int AS "activeListings",
      COUNT(CASE WHEN l."isPublished" = false THEN 1 END)::int AS "draftListings",
      COUNT(CASE WHEN l."isPublished" = true 
        AND l."availablePaletteCapacity" - (
          SELECT COALESCE(SUM(b."numberOfPallets"), 0)
          FROM booking b
          WHERE b."listingId" = l.id AND b.status = 'IN_PROGRESS'
        ) <= 0 THEN 1 END)::int AS "fullyBookedListings",
      COALESCE(SUM(
        l."availablePaletteCapacity" - (
          SELECT COALESCE(SUM(b."numberOfPallets"), 0)
          FROM booking b
          WHERE b."listingId" = l.id AND b.status = 'IN_PROGRESS'
        )
      ), 0)::int AS "totalAvailableCapacity"
    FROM listing l
    WHERE l."sellerId" = $1
  `,
          [sellerId],
        )
        .then((rows) => rows[0]), // ← raw query returns array, get first row
    ]);
    return ListMapper.toSellerListingResponse(data, total, page, limit, {
      activeListings: Number(stats?.activeListings ?? 0),
      fullyBookedListings: Number(stats?.fullyBookedListings ?? 0),
      draftListings: Number(stats?.draftListings ?? 0),
      totalAvailableCapacity: Number(stats?.totalAvailableCapacity ?? 0),
    });
  }

  private async getSingleListingDetails(
    sellerId: string,
    listingId: string,
  ): Promise<SellerListingDetailsDto> {
    const [listing, stats] = await Promise.all([
      this.listingRepo
        .createQueryBuilder('l')
        .leftJoinAndSelect('l.images', 'img')
        .where('l.id = :listingId', { listingId })
        .andWhere('l.sellerId = :sellerId', { sellerId })
        .getOne(),

      this.dataSource
        .createQueryBuilder()
        .select([
          'COUNT(*)::int as "totalBookings"',
          `COUNT(CASE WHEN b.status = :inProgress THEN 1 END)::int as "activeBookings"`,
          `COALESCE(SUM(CASE WHEN b.status = :inProgress THEN b."numberOfPallets" ELSE 0 END), 0)::int as "occupiedPallets"`,
        ])
        .from('booking', 'b')
        .where('b."listingId" = :listingId', { listingId })
        .setParameter('inProgress', BookingStatus.IN_PROGRESS)
        .getRawOne(),
    ]);

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    return SellerListingMapper.toDetailsDto(listing, {
      totalBookings: Number(stats?.totalBookings ?? 0),

      activeBookings: Number(stats?.activeBookings ?? 0),

      occupiedPallets: Number(stats?.occupiedPallets ?? 0),
    });
  }

  async getSellerListing(
    userId: string,
    pagination: PaginationDto,
  ): Promise<ISellerListingResponse> {
    const seller = await this.userService.getSellerContext(userId);
    return this.getListing(seller.id, pagination);
  }

  async getSellerListingById(userId: string, listingId: string) {
    const seller = await this.userService.getSellerContext(userId);

    return this.getSingleListingDetails(seller.id, listingId);
  }

  async getListDraft(
    listingId: string,
    userId: string,
  ): Promise<Partial<IListing>> {
    const listing = await this.listingHelperService.getUserListing(
      listingId,
      userId,
    );
    if (listing.isPublished) {
      throw new AppException(
        'LISTING_NOT_DRAFT',
        'This listing is already published and is not a draft',
        HttpStatus.BAD_REQUEST,
      );
    }
    return ListingMapper.stripNulls(ListingMapper.toDto(listing));
  }

  async getDraftGrouped(
    listingId: string,
    userId: string,
  ): Promise<IGroupedDraftListingResponse> {
    const listing = await this.listingHelperService.getUserListing(
      listingId,
      userId,
    );
    if (listing.isPublished) {
      throw new AppException(
        'LISTING_NOT_DRAFT',
        'This listing is already published and is not a draft',
        HttpStatus.BAD_REQUEST,
      );
    }

    return ListingMapper.toGroupedDraftDto(listing);
  }

  async getUserDrafts(
    userId: string,
    pagination: PaginationDto,
  ): Promise<IPaginatedListingResponse> {
    const seller = await this.userService.getSellerContext(userId);
    const { page, limit, skip } =
      this.paginationService.getPagination(pagination);

    const [drafts, total] = await Promise.all([
      this.listingRepo.find({
        where: { sellerId: seller.id, isPublished: false },
        relations: ['images'],
        order: { updatedAt: 'DESC' },
        take: limit,
        skip,
      }),
      this.listingRepo.count({
        where: { sellerId: seller.id, isPublished: false },
      }),
    ]);

    return {
      data: drafts.map((d) =>
        ListingMapper.stripNulls(ListingMapper.toDto(d)),
      ) as IListing[],
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getUtilizationStorage(userId: string): Promise<utilizationResponse> {
    const seller = await this.userService.getSellerContext(userId);
    let sellerId = seller.id;
    const rows = await this.listingRepo
      .createQueryBuilder('listing')
      .leftJoin(
        'listing.bookings',
        'booking',
        'booking.status NOT IN (:...excluded)',
        {
          excluded: [
            BookingStatus.CANCELLED,
            BookingStatus.INCOMPLETE,
            BookingStatus.REJECTED,
          ],
        },
      )
      .where('listing.sellerId = :sellerId', { sellerId })
      .andWhere('listing.isPublished = true')
      .select([
        'listing.storageType                          AS "storageType"',
        'SUM(listing.availablePaletteCapacity)        AS "totalCapacity"',
        'COALESCE(SUM(booking.numberOfPallets), 0)    AS "usedCapacity"',
      ])
      .groupBy('listing.storageType')
      .getRawMany<{
        storageType: PreferredStorageType;
        totalCapacity: string;
        usedCapacity: string;
      }>();

    const get = (type: PreferredStorageType) =>
      rows.find((r) => r.storageType === type);

    const dryAmbient = get(PreferredStorageType.DRY_AMBIENT);
    const airConditioned = get(PreferredStorageType.AIR_CONDITIONED);
    const cool = get(PreferredStorageType.COOL);
    const frozen = get(PreferredStorageType.FROZEN);

    const toNum = (v?: string) => Number(v ?? 0);

    const dryAmbientTotal = toNum(dryAmbient?.totalCapacity);
    const airConditionedTotal = toNum(airConditioned?.totalCapacity);
    const coolTotal = toNum(cool?.totalCapacity);
    const frozenTotal = toNum(frozen?.totalCapacity);

    const dryAmbientUsed = toNum(dryAmbient?.usedCapacity);
    const airConditionedUsed = toNum(airConditioned?.usedCapacity);
    const coolUsed = toNum(cool?.usedCapacity);
    const frozenUsed = toNum(frozen?.usedCapacity);

    const pct = (used: number, total: number) =>
      total > 0 ? Math.round((used / total) * 100) : 0;

    return {
      id: sellerId,
      sellerId,

      dryAmbientStorage: dryAmbientUsed || undefined,
      airConditionedStorage: airConditionedUsed || undefined,
      coolStorage: coolUsed || undefined,
      frozenStorage: frozenUsed || undefined,

      dryAmbientTotal,
      airConditionedTotal,
      coolTotal,
      frozenTotal,

      dryAmbientPercentage: pct(dryAmbientUsed, dryAmbientTotal),
      airConditionedPercentage: pct(airConditionedUsed, airConditionedTotal),
      coolPercentage: pct(coolUsed, coolTotal),
      frozenPercentage: pct(frozenUsed, frozenTotal),
    };
  }

  async financeOverView(userId: string): Promise<financeResponse> {
    const seller = await this.userService.getSellerContext(userId);
    const sellerId = seller.id;

    const { firstDay, nextFirstDay } = this.dateService.currentMonthWindow();

    const revenueRow = await this.listingRepo
      .createQueryBuilder('listing')
      .innerJoin(
        'listing.bookings',
        'booking',
        'booking.status NOT IN (:...excluded)',
        {
          excluded: [
            BookingStatus.CANCELLED,
            BookingStatus.INCOMPLETE,
            BookingStatus.REJECTED,
          ],
        },
      )
      .innerJoin('booking.invoices', 'invoice')
      .where('listing.sellerId = :sellerId', { sellerId })
      .andWhere('listing.isPublished = true')
      .select([
        `COALESCE(SUM(CASE
        WHEN invoice.status = :paid
        AND invoice."paidAt" >= :firstDay AND invoice."paidAt" < :nextFirstDay
        THEN invoice."totalDue" ELSE 0
      END), 0)                              AS "thisMonthRevenue"`,

        `COALESCE(SUM(CASE
        WHEN invoice.status IN (:...pending)
        THEN invoice."totalDue" ELSE 0
      END), 0)                              AS "pendingPayouts"`,
      ])
      .setParameters({
        paid: InvoiceStatus.PAID,
        pending: [InvoiceStatus.UPCOMING, InvoiceStatus.DUE],
        firstDay,
        nextFirstDay,
      })
      .getRawOne<{ thisMonthRevenue: string; pendingPayouts: string }>();

    const utilization = await this.getUtilizationStorage(userId);

    const toNum = (v?: string) => Number(v ?? 0);

    return {
      thisMonthRevenue: toNum(revenueRow?.thisMonthRevenue),
      pendingPayouts: toNum(revenueRow?.pendingPayouts),

      ...utilization,
    };
  }
}
