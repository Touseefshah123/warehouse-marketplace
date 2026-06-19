import { ListingEntity } from '../../../entities/seller/listing.entity';
import {
  IGroupedDraftListingResponse,
  IListing,
} from '../types/interfaces/listing.interfaces';

export class ListingMapper {
  static stripNulls(dto: IListing): Partial<IListing> {
    return Object.fromEntries(
      Object.entries(dto).filter(([, v]) => v !== null && v !== undefined),
    ) as Partial<IListing>;
  }

  static toDto(listing: ListingEntity): IListing {
    return {
      id: listing.id,
      sellerId: listing.sellerId,
      location: listing.location,
      latitude: listing.latitude,
      longitude: listing.longitude,
      description: listing.description,
      aboutFacility: listing.aboutFacility ?? null,
      isPublished: listing.isPublished,
      storageType: listing.storageType ?? null,
      palletUnit: listing.palletUnit ?? null,
      palletType: listing.palletType ?? null,
      maxPalletHeight: listing.maxPalletHeight ?? null,
      minimumTemperature: listing.minimumTemperature ?? null,
      maximumTemperature: listing.maximumTemperature ?? null,
      allowedGeneralGoods: listing.allowedGeneralGoods ?? null,
      allowedHazardousMaterial: listing.allowedHazardousMaterial ?? null,
      totalPaletteCapacity: listing.totalPaletteCapacity ?? null,
      availablePaletteCapacity: listing.availablePaletteCapacity ?? null,
      minimumBookingQuantity: listing.minimumBookingQuantity ?? null,
      minimumDurationInNumberOfDays:
        listing.minimumDurationInNumberOfDays ?? null,
      availabilityStartDate: listing.availabilityStartDate ?? null,
      availabilityEndDate: listing.availabilityEndDate ?? null,
      availabilityReview: listing.availabilityReview ?? null,
      pricePerPalletePerMonth: listing.pricePerPalletePerMonth ?? null,
      basePrice: listing.basePrice ?? null,
      volumeDiscounts: listing.volumeDiscountsPercentage ?? null,
      minimumVolume: listing.minimumVolume ?? null,
      longTermDiscounts: listing.longTermDiscountsPercentage ?? null,
      minimumDuration: listing.minimumDuration ?? null,
      inboundHandlingFee: listing.inboundHandlingFee ?? null,
      outboundHandlingFee: listing.outboundHandlingFee ?? null,
      transportType: listing.transportType ?? null,
      transportCoverageArea: listing.transportCoverageArea ?? null,
      transportPricing: listing.transportPricing ?? null,
      transportFee: listing.transportFee ?? null,
      createdAt: listing.createdAt,
      updatedAt: listing.updatedAt,
      images: listing.images?.map((img) => ({
        id: img.id,
        imageUrl: img.imageUrl,
      })),
    };
  }

  static toGroupedDraftDto(
    listing: ListingEntity,
  ): IGroupedDraftListingResponse {
    const hasVolumeDiscount =
      listing.minimumVolumeDiscount !== null &&
      listing.minimumVolumeDiscount !== undefined &&
      listing.volumeDiscountsPercentage !== null &&
      listing.volumeDiscountsPercentage !== undefined;

    const hasLongTermDiscount =
      listing.maximumDurationDiscount !== null &&
      listing.maximumDurationDiscount !== undefined &&
      listing.longTermDiscountsPercentage !== null &&
      listing.longTermDiscountsPercentage !== undefined;

    const hasInboundHandling =
      listing.inboundHandlingFee !== null &&
      listing.inboundHandlingFee !== undefined;

    const hasOutboundHandling =
      listing.outboundHandlingFee !== null &&
      listing.outboundHandlingFee !== undefined;

    const requiresTransport =
      listing.transportType !== null && listing.transportType !== undefined;

    return {
      id: listing.id,
      sellerId: listing.sellerId,
      isPublished: listing.isPublished,
      createdAt: listing.createdAt.toISOString(),
      location: {
        name: listing.name,
        streetAddress: listing.streetAddress,
        city: listing.city,
        postcode: listing.postcode,
        country: listing.country,
        latitude: listing.latitude,
        longitude: listing.longitude,
        description: listing.description,
        aboutFacility: listing.aboutFacility ?? null,
      },
      storageDetails: {
        minimumTemperature: listing.minimumTemperature ?? null,
        storageType: listing.storageType ?? null,
        maximumTemperature: listing.maximumTemperature ?? null,
        unitOfMeasurement: listing.palletUnit ?? null,
        palletType: listing.palletType ?? null,
        maxPalletHeight: listing.maxPalletHeight ?? null,
        allowedGeneralGoods: listing.allowedGeneralGoods ?? null,
        allowedHazardousGoods: listing.allowedHazardousMaterial ?? null,
      },
      capacityAndAvailability: {
        totalPaletteCapacity: listing.totalPaletteCapacity ?? null,
        availablePaletteCapacity: listing.availablePaletteCapacity ?? null,
        minimumBookingQuantity: listing.minimumBookingQuantity ?? null,
        minimumDurationInNumberOfDays:
          listing.minimumDurationInNumberOfDays ?? null,
        availabilityStartDate: listing.availabilityStartDate ?? null,
        availabilityEndDate: listing.availabilityEndDate ?? null,
        availabilityReview: listing.availabilityReview ?? null,
      },
      pricing: {
        basePrice: listing.basePrice ?? null,
        volumeDiscount: {
          available: hasVolumeDiscount,
          minimumVolume: listing.minimumVolume ?? null,
          minimumVolumeThreshold: listing.minimumVolumeDiscount ?? null,
          discountPercentage: listing.volumeDiscountsPercentage ?? null,
        },
        longTermDiscount: {
          available: hasLongTermDiscount,
          minimumDuration: listing.minimumDuration ?? null,
          maximumDurationThreshold: listing.maximumDurationDiscount ?? null,
          discountPercentage: listing.longTermDiscountsPercentage ?? null,
        },
      },
      operationsAndSLAs: {
        inboundHandling: {
          supported: hasInboundHandling,
          fee: listing.inboundHandlingFee ?? null,
        },
        outboundHandling: {
          supported: hasOutboundHandling,
          fee: listing.outboundHandlingFee ?? null,
        },
        transport: {
          required: requiresTransport,
          type: listing.transportType ?? null,
          coverageArea: listing.transportCoverageArea ?? null,
          pricing: listing.transportPricing ?? null,
          fee: listing.transportFee ?? null,
        },
      },
      media: {
        images:
          listing.images?.map((img) => ({
            id: img.id,
            imageUrl: img.imageUrl,
          })) ?? [],
      },
    };
  }
}
