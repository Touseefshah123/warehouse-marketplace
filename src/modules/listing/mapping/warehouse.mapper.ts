// warehouse.mapper.ts

import { ListingEntity } from '../../../entities/seller/listing.entity';
import { WarehouseDetailsDto } from '../dtos/listingDetailsDto/listing-details.dto';
import { WarehouseListResponseDto } from '../dtos/listingDetailsDto/list-response.dto';
import {
  MapCenterDto,
  MapLocationDto,
  MapsDataDto,
} from '../dtos/listingDetailsDto/listing-map-location.dto';

type WarehouseCostDetails = {
  storagePallets: number | null;
  ratePerPallet: number | null;
  monthlyCost: number | null;
  durationMonths: number | null;
  subtotal: number | null;
  volumeDiscountPercentage: number | null;
  minimumVolumeForDiscount: number | null;
  longTermDiscountPercentage: number | null;
  minimumDurationForDiscount: number | null;
};

export type WarehouseDetailsOptions = {
  isWatchlisted?: boolean;
  isAvailable?: boolean;
  remainingPalletCapacity?: number | null;
  pricePerPalletPerMonth?: number | null;
  basePrice?: number | null;
  costDetails?: WarehouseCostDetails | null;
};

function safeToISODateString(
  dateValue: Date | string | null | undefined,
): string | null {
  if (!dateValue) return null;
  if (dateValue instanceof Date) {
    return isNaN(dateValue.getTime())
      ? null
      : dateValue.toISOString().split('T')[0];
  }
  const parsed = new Date(dateValue);
  return isNaN(parsed.getTime()) ? null : parsed.toISOString().split('T')[0];
}

function safeDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export class WarehouseMapper {
  static toWarehouseDetails(
    listing: ListingEntity,
    isWatchlistedOrOptions: boolean | WarehouseDetailsOptions = false,
  ): WarehouseDetailsDto {
    const options =
      typeof isWatchlistedOrOptions === 'boolean'
        ? { isWatchlisted: isWatchlistedOrOptions }
        : isWatchlistedOrOptions;
    const available =
      options.isAvailable ?? WarehouseMapper.computeAvailability(listing);
    const remaining = options.remainingPalletCapacity ?? null;
    const pricePerPalletPerMonth =
      options.pricePerPalletPerMonth ?? listing.pricePerPalletePerMonth ?? null;
    const basePrice =
      options.basePrice ??
      (listing.basePrice != null ? Number(listing.basePrice) : null);
    const costDetails = options.costDetails ?? {
      storagePallets: null,
      ratePerPallet: pricePerPalletPerMonth,
      monthlyCost: null,
      durationMonths: null,
      subtotal: null,
      volumeDiscountPercentage: listing.volumeDiscountsPercentage ?? null,
      minimumVolumeForDiscount: listing.minimumVolumeDiscount ?? null,
      longTermDiscountPercentage: listing.longTermDiscountsPercentage ?? null,
      minimumDurationForDiscount: listing.maximumDurationDiscount ?? null,
    };

    return {
      id: listing.id,
      images: (listing.images ?? []).map((img) => ({
        id: img.id,
        imageUrl: img.imageUrl,
      })),
      metaData: {
        name: listing.name,
        description: listing.description ?? null,
        aboutFacility: listing.aboutFacility ?? null,
      },
      specs: {
        storage: {
          storageType: listing.storageType ?? null,
          status: available ? 'AVAILABLE' : 'UNAVAILABLE',
          palletUnit: listing.palletUnit ?? null,
          palletType: listing.palletType ?? null,
          maxPalletHeight: listing.maxPalletHeight ?? null,
          maximumTemperature: listing.maximumTemperature ?? null,
          allowedGeneralGoods: listing.allowedGeneralGoods ?? null,
          allowedHazardousMaterial: listing.allowedHazardousMaterial ?? null,
        },
        capacity: {
          totalPalletCapacity: listing.totalPaletteCapacity ?? null,
          availablePalletCapacity: listing.availablePaletteCapacity ?? null,
          remainingPalletCapacity: remaining,
          minimumBookingQuantity: listing.minimumBookingQuantity ?? null,
          minimumDurationInNumberOfDays:
            listing.minimumDurationInNumberOfDays ?? null,
          availabilityStartDate: safeToISODateString(
            listing.availabilityStartDate,
          ),
          availabilityEndDate: safeToISODateString(listing.availabilityEndDate),
        },
        pricing: {
          pricePerPalletPerMonth,
          basePrice,
          inboundHandlingFee: listing.inboundHandlingFee ?? null,
          outboundHandlingFee: listing.outboundHandlingFee ?? null,
          discounts: {
            volumeDiscounts: listing.volumeDiscountsPercentage ?? null,
            minimumVolume: listing.minimumVolume ?? null,
            longTermDiscounts: listing.longTermDiscountsPercentage ?? null,
            minimumDuration: listing.minimumDuration ?? null,
          },
          costDetails,
        },
        transport: {
          transportType: listing.transportType ?? null,
          transportCoverageArea: listing.transportCoverageArea ?? null,
          transportPricing: listing.transportPricing ?? null,
          transportFee: listing.transportFee ?? null,
        },
      },
      location: {
        lat: listing.latitude ?? undefined,
        lng: listing.longitude ?? undefined,
        name: listing.name,
        address: {
          line1: listing.streetAddress ?? null,
          line2: null,
          city: listing.city ?? null,
          state: null,
          country: listing.country ?? null,
          zipCode: listing.postcode ?? null,
        },
        nearby: {
          cityCenter: null,
          airportDistance: null,
          highwayAccess: null,
        },
      },
      ratingAndReviews: {
        total: 0,
        averageRating: 0,
      },
      flags: {
        isWatchlisted: options.isWatchlisted ?? false,
        isAvailable: available,
        isVerified: listing.isPublished,
      },
    };
  }

  static toWarehouseDetailsList(
    listings: ListingEntity[],
    detailsByListingId: Map<string, WarehouseDetailsOptions>,
  ): WarehouseDetailsDto[] {
    return listings.map((listing) =>
      WarehouseMapper.toWarehouseDetails(
        listing,
        detailsByListingId.get(listing.id) ?? false,
      ),
    );
  }

  static toWarehouseListResponse(
    listings: ListingEntity[],
    detailsByListingId: Map<string, WarehouseDetailsOptions>,
    pricesByListingId: Map<string, number>,
    pagination: WarehouseListResponseDto['pagination'],
  ): WarehouseListResponseDto {
    return {
      data: WarehouseMapper.toWarehouseDetailsList(
        listings,
        detailsByListingId,
      ),
      mapsData: WarehouseMapper.buildMapsData(listings, pricesByListingId),
      pagination,
    };
  }

  static toWarehouseMapLocation(
    listing: ListingEntity,
    pricePerPalletPerMonth?: number | null,
  ): MapLocationDto {
    const price = pricePerPalletPerMonth ?? listing.pricePerPalletePerMonth;
    return {
      id: listing.id,
      name: listing.name,
      lat: listing.latitude ?? undefined,
      lng: listing.longitude ?? undefined,
      price: price ? `${price} SAR/pallet` : 'N/A',
      storageType: listing.storageType ?? null,
    };
  }

  static buildMapsData(
    listings: ListingEntity[],
    pricesByListingId?: Map<string, number>,
  ): MapsDataDto {
    return {
      locations: listings.map((listing) =>
        WarehouseMapper.toWarehouseMapLocation(
          listing,
          pricesByListingId?.get(listing.id),
        ),
      ),
      center: WarehouseMapper.getMapCenter(listings),
      zoom: 10,
    };
  }

  private static getMapCenter(listings: ListingEntity[]): MapCenterDto {
    const first = listings.find(
      (l) => l.latitude != null && l.longitude != null,
    );
    return {
      lat: first?.latitude ?? 24.7136,
      lng: first?.longitude ?? 46.6753,
    };
  }

  private static computeAvailability(listing: ListingEntity): boolean {
    if (!listing.isPublished) return false;
    const now = new Date();
    const start = safeDate(listing.availabilityStartDate);
    const end = safeDate(listing.availabilityEndDate);
    if (start && start > now) return false;
    if (end && end < now) return false;
    return true;
  }
}
