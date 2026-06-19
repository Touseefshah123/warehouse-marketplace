import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { AppException } from '../../../exceptions/app.exception';
import { ListingEntity } from '../../../entities/seller/listing.entity';

import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import { ACTIVE_STATUSES } from '../../../constants/enums/booking-status-groups';
import { UserService } from '../../users/user.service';
import { CapacityByStorageTypeRow } from '../types/interfaces/listing.interfaces';

interface ListingCapacityInput {
  availablePaletteCapacity?: number | null;
}

interface ListingAvailabilityInput {
  minimumBookingQuantity?: number | null;
}

@Injectable()
export class ListingHelperService {
  constructor(
    @InjectRepository(ListingEntity)
    private readonly listingRepo: Repository<ListingEntity>,

    private readonly userService: UserService,
  ) {}
  async verifyListingById(listingId: string): Promise<string> {
    const listing = await this.listingRepo.findOne({
      where: { id: listingId },
      select: { id: true },
    });

    if (!listing) {
      throw new AppException(
        'LISTING_NOT_FOUND',
        'Listing not found',
        HttpStatus.NOT_FOUND,
      );
    }

    return listing.id;
  }
  async getListing(
    manager: EntityManager,
    listingId: string,
  ): Promise<ListingEntity> {
    const listing = await manager.findOne(ListingEntity, {
      where: { id: listingId },
      lock: { mode: 'pessimistic_write' },
    });

    if (!listing) {
      throw new AppException(
        'LISTING_NOT_FOUND',
        'Listing not found',
        HttpStatus.NOT_FOUND,
      );
    }

    return listing;
  }

  async validateBookingCapacityForPayment(
    manager: EntityManager,
    params: {
      listingId: string;
      bookingId: string;
      numberOfPallets: number;
      startDate: Date;
      endDate: Date;
    },
  ): Promise<number> {
    const listing = await this.getListing(manager, params.listingId);

    const overlap = await manager
      .createQueryBuilder()
      .select('COALESCE(SUM(b."numberOfPallets"), 0)', 'booked')
      .from('booking', 'b')
      .where('b."listingId" = :listingId', { listingId: params.listingId })
      .andWhere('b.id != :bookingId', { bookingId: params.bookingId })
      .andWhere('b.status IN (:...activeStatuses)', {
        activeStatuses: ACTIVE_STATUSES,
      })
      .andWhere('b."startDate" < :endDate', { endDate: params.endDate })
      .andWhere('b."endDate" > :startDate', { startDate: params.startDate })
      .getRawOne<{ booked: string }>();

    const remaining =
      Number(listing.availablePaletteCapacity ?? 0) -
      Number(overlap?.booked ?? 0);

    if (params.numberOfPallets > remaining) {
      throw new AppException(
        'INSUFFICIENT_CAPACITY',
        `Capacity no longer available. Only ${remaining} pallets remaining`,
        HttpStatus.BAD_REQUEST,
      );
    }

    return remaining;
  }

  async getUserListing(
    listingId: string,
    userId: string,
  ): Promise<ListingEntity> {
    const [listing, seller] = await Promise.all([
      this.listingRepo.findOne({
        where: { id: listingId },
        relations: ['images'],
        select: {
          id: true,
          isPublished: true,
          sellerId: true,

          //   location: true,
          name: true,
          streetAddress: true,
          city: true,
          postcode: true,
          country: true,
          description: true,
          aboutFacility: true,
          storageType: true,
          palletUnit: true,
          palletType: true,
          maxPalletHeight: true,
          minimumTemperature: true,
          maximumTemperature: true,
          allowedGeneralGoods: true,
          allowedHazardousMaterial: true,
          totalPaletteCapacity: true,
          availablePaletteCapacity: true,
          minimumBookingQuantity: true,
          minimumDurationInNumberOfDays: true,
          availabilityStartDate: true,
          availabilityEndDate: true,
          availabilityReview: true,
          basePrice: true,
          pricePerPalletePerMonth: true,
          minimumVolumeDiscount: true,
          volumeDiscountsPercentage: true,
          minimumVolume: true,
          maximumDurationDiscount: true,
          longTermDiscountsPercentage: true,
          minimumDuration: true,
          inboundHandlingFee: true,
          outboundHandlingFee: true,
          transportType: true,
          transportCoverageArea: true,
          transportPricing: true,
          transportFee: true,
          createdAt: true,
          updatedAt: true,
          images: { id: true, imageUrl: true },
        },
      }),
      this.userService.getSellerContext(userId),
    ]);

    if (!listing)
      throw new AppException(
        'LISTING_NOT_FOUND',
        'Listing not found',
        HttpStatus.NOT_FOUND,
      );
    if (listing.sellerId !== seller.id) {
      throw new AppException(
        'LISTING_ACCESS_DENIED',
        'You do not own this listing',
        HttpStatus.FORBIDDEN,
      );
    }

    return listing;
  }
  async getEditableListing(
    listingId: string,
    userId: string,
  ): Promise<ListingEntity> {
    const listing = await this.getUserListing(listingId, userId);

    if (listing.isPublished) {
      throw new AppException(
        'LISTING_ALREADY_PUBLISHED',
        'Published listing cannot be modified',
        HttpStatus.BAD_REQUEST,
      );
    }

    return listing;
  }
  async sellerUser(listingId: string, userId: string): Promise<void> {
    const seller = await this.userService.getSellerContext(userId);
    const exists = await this.listingRepo.existsBy({
      id: listingId,
      sellerId: seller.id,
    });
    if (!exists)
      if (!exists)
        throw new AppException(
          'LISTING_NOT_FOUND',
          'Listing not found or access denied',
          HttpStatus.NOT_FOUND,
        );
  }

  async getPublishedListing(listingId: string): Promise<ListingEntity> {
    const listing = await this.listingRepo.findOne({
      where: { id: listingId },
      select: {
        id: true,
        sellerId: true,
        location: true,
        isPublished: true,
        storageType: true,
        availablePaletteCapacity: true,
        minimumBookingQuantity: true,
        availabilityStartDate: true,
        availabilityEndDate: true,
        availabilityReview: true,
        minimumDurationInNumberOfDays: true,
        pricePerPalletePerMonth: true,
        inboundHandlingFee: true,
        outboundHandlingFee: true,
      },
    });

    if (!listing) {
      throw new AppException(
        'LISTING_NOT_FOUND',
        'Listing not found',
        HttpStatus.NOT_FOUND,
      );
    }
    if (!listing.isPublished) {
      throw new AppException(
        'LISTING_NOT_PUBLISHED',
        'Listing is not published',
        HttpStatus.BAD_REQUEST,
      );
    }

    return listing;
  }

  validateListingRules(
    numberOfPallets: number,
    storageType: PreferredStorageType,
    listing: ListingEntity,
  ): void {
    if (numberOfPallets > listing.availablePaletteCapacity!) {
      throw new AppException(
        'CAPACITY_EXCEEDED',
        `Requested pallets exceed available capacity (${listing.availablePaletteCapacity})`,
        HttpStatus.BAD_REQUEST,
      );
    }
    if (storageType !== listing.storageType) {
      throw new AppException(
        'STORAGE_TYPE_MISMATCH',
        'storageType does not match listing',
        HttpStatus.BAD_REQUEST,
      );
    }
    if (numberOfPallets < listing.minimumBookingQuantity!) {
      throw new AppException(
        'BELOW_MINIMUM_QUANTITY',
        `Minimum booking quantity is ${listing.minimumBookingQuantity}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  async fetchPriceAndCapacity(
    listingId: string,
  ): Promise<{ price: number; capacity: number }> {
    const listing = await this.listingRepo.findOne({
      where: { id: listingId },
      select: { pricePerPalletePerMonth: true, availablePaletteCapacity: true },
    });
    if (!listing) {
      throw new AppException(
        'LISTING_NOT_FOUND',
        'Listing not found',
        HttpStatus.NOT_FOUND,
      );
    }
    return {
      price: Number(listing.pricePerPalletePerMonth ?? 0),
      capacity: Number(listing.availablePaletteCapacity ?? 0),
    };
  }

  async getHandlingFees(
    listingId: string,
    requiresInbound: boolean,
    requiresOutbound: boolean,
  ): Promise<number> {
    const listing = await this.listingRepo.findOne({
      where: { id: listingId },
      select: { id: true, inboundHandlingFee: true, outboundHandlingFee: true },
    });
    if (!listing) {
      throw new AppException(
        'LISTING_NOT_FOUND',
        'Listing not found',
        HttpStatus.NOT_FOUND,
      );
    }
    return (
      (requiresInbound ? (listing.inboundHandlingFee ?? 0) : 0) +
      (requiresOutbound ? (listing.outboundHandlingFee ?? 0) : 0)
    );
  }

  async getSellerListingIds(sellerId: string): Promise<string[]> {
    const rows = await this.listingRepo
      .createQueryBuilder('listing')
      .where('listing.sellerId = :sellerId', { sellerId })
      .select('listing.id')
      .getRawMany<{ listing_id: string }>();
    return rows.map((r) => r.listing_id);
  }

  async getPublishedListings(sellerId: string): Promise<{
    listingIds: string[];
    count: number;
  }> {
    const rows = await this.listingRepo
      .createQueryBuilder('listing')
      .where('listing.sellerId = :sellerId', { sellerId })
      .andWhere('listing.isPublished = :isPublished', {
        isPublished: true,
      })
      .select('listing.id')
      .getRawMany<{ listing_id: string }>();

    const listingIds = rows.map((row) => row.listing_id);

    return {
      listingIds,
      count: listingIds.length,
    };
  }

  async getBookedPalletsByListingIds(
    listingIds: string[],
    startDate: Date | null,
    endDate: Date | null,
  ): Promise<Map<string, number>> {
    if (!listingIds.length) return new Map();

    const bookedQuery = this.listingRepo.manager
      .createQueryBuilder()
      .select('booking."listingId"', 'listingId')
      .addSelect('COALESCE(SUM(booking."numberOfPallets"), 0)', 'booked')
      .from('booking', 'booking')
      .where('booking.status IN (:...activeStatuses)', {
        activeStatuses: ACTIVE_STATUSES,
      })
      .andWhere('booking."listingId" IN (:...listingIds)', { listingIds });

    if (startDate && endDate) {
      bookedQuery
        .andWhere('booking."startDate" < :endDate', { endDate })
        .andWhere('booking."endDate" > :startDate', { startDate });
    } else if (startDate) {
      bookedQuery.andWhere('booking."endDate" > :startDate', { startDate });
    } else if (endDate) {
      bookedQuery.andWhere('booking."startDate" < :endDate', { endDate });
    }

    const bookedRows = await bookedQuery
      .groupBy('booking."listingId"')
      .getRawMany<{ listingId: string; booked: string }>();

    return new Map(
      bookedRows.map((row) => [row.listingId, Number(row.booked)]),
    );
  }

  getRemainingPalletCapacity(
    listing: ListingCapacityInput,
    bookedPallets: number,
  ): number {
    return Math.max(
      0,
      Number(listing.availablePaletteCapacity ?? 0) - bookedPallets,
    );
  }

  isListingAvailableForPalletRequest(
    listing: ListingAvailabilityInput,
    remainingPallets: number,
    requestedPallets?: number,
    requestedCapacity?: number,
  ): boolean {
    const minimumBookingQuantity = listing.minimumBookingQuantity ?? 1;
    return (
      remainingPallets >= minimumBookingQuantity &&
      (!requestedPallets || remainingPallets >= requestedPallets) &&
      (!requestedCapacity || remainingPallets >= requestedCapacity)
    );
  }

  async getSellerTotalCapacity(sellerId: string): Promise<number> {
    const result = await this.listingRepo
      .createQueryBuilder('listing')
      .where('listing.sellerId = :sellerId', { sellerId })
      .andWhere('listing.isPublished = true')
      .select('SUM(listing.totalPaletteCapacity)', 'totalCapacity')
      .getRawOne<{ totalCapacity: string }>();

    return Number(result?.totalCapacity ?? 0);
  }

  async getSellerCapacityByStorageType(
    sellerId: string,
  ): Promise<CapacityByStorageTypeRow[]> {
    return this.listingRepo
      .createQueryBuilder('listing')
      .where('listing.sellerId = :sellerId', { sellerId })
      .andWhere('listing.isPublished = true')
      .andWhere('listing.storageType IN (:...storageTypes)', {
        storageTypes: [
          PreferredStorageType.DRY_AMBIENT,
          PreferredStorageType.AIR_CONDITIONED,
          PreferredStorageType.COOL,
          PreferredStorageType.FROZEN,
        ],
      })
      .select([
        '"listing"."storageType" AS "storageType"',
        'SUM("listing"."totalPaletteCapacity") AS "totalCapacity"',
      ])
      .groupBy('"listing"."storageType"')
      .getRawMany<CapacityByStorageTypeRow>();
  }

  listPriceDetails(
    startDate: Date | null,
    endDate: Date | null,
    pallets: number | undefined,
    pricePerPalletePerMonth: number | null | undefined,
    fallbackMinimumDurationInDays?: number | null,
    discounts?: {
      volumeDiscountsPercentage?: number | null;
      minimumVolume?: number | null;
      longTermDiscountsPercentage?: number | null;
      minimumDuration?: number | null;
    },
  ):
    | {
        storagePallets: number;
        ratePerPallet: number;
        monthlyCost: number;
        durationMonths: number;
        subtotal: number;
        volumeDiscountPercentage: number | null;
        minimumVolumeForDiscount: number | null;
        longTermDiscountPercentage: number | null;
        minimumDurationForDiscount: number | null;
      }
    | undefined {
    if (!pallets) return undefined;

    const ratePerPallet = Number(pricePerPalletePerMonth ?? 0);

    const durationMonths =
      startDate && endDate
        ? (() => {
            const fullMonths =
              (endDate.getFullYear() - startDate.getFullYear()) * 12 +
              (endDate.getMonth() - startDate.getMonth());
            const leftoverDays = endDate.getDate() - startDate.getDate();
            return Math.max(1, leftoverDays > 0 ? fullMonths + 1 : fullMonths);
          })()
        : Math.max(
            1,
            Math.ceil(Number(fallbackMinimumDurationInDays ?? 30) / 30),
          );
    const monthlyCost = pallets * ratePerPallet;
    const subtotal = monthlyCost * durationMonths;

    return {
      storagePallets: pallets,
      ratePerPallet,
      monthlyCost,
      durationMonths,
      subtotal,
      volumeDiscountPercentage: discounts?.volumeDiscountsPercentage ?? null,
      minimumVolumeForDiscount: discounts?.minimumVolume ?? null,
      longTermDiscountPercentage:
        discounts?.longTermDiscountsPercentage ?? null,
      minimumDurationForDiscount: discounts?.minimumDuration ?? null,
    };
  }
}
