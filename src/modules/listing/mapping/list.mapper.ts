import { ListingEntity } from '../../../entities/seller/listing.entity';
import { ListingImageEntity } from '../../../entities/seller/listing-image.entity';
import { ISellerListingResponse } from '../types/interfaces/response-interface';
import {
  IListing,
  IPaginatedListingResponse,
  IUploadListingImagesResponse,
  ISellerListing,
} from '../types/interfaces/listing.interfaces';

export class ListMapper {
  static toListingImage(image: ListingImageEntity) {
    return {
      id: image.id,
      imageUrl: image.imageUrl,
    };
  }

  static toListing(listing: ListingEntity): IListing {
    return {
      id: listing.id,
      sellerId: listing.sellerId,
      location: listing.location,
      latitude: listing.latitude,
      longitude: listing.longitude,
      description: listing.description,
      aboutFacility: listing.aboutFacility,
      isPublished: listing.isPublished,
      storageType: listing.storageType,
      palletUnit: listing.palletUnit,
      palletType: listing.palletType,
      maxPalletHeight: listing.maxPalletHeight,
      maximumTemperature: listing.maximumTemperature,
      allowedGeneralGoods: listing.allowedGeneralGoods,
      allowedHazardousMaterial: listing.allowedHazardousMaterial,
      totalPaletteCapacity: listing.totalPaletteCapacity,
      availablePaletteCapacity: listing.availablePaletteCapacity,
      minimumBookingQuantity: listing.minimumBookingQuantity,
      minimumDurationInNumberOfDays: listing.minimumDurationInNumberOfDays,
      availabilityStartDate: listing.availabilityStartDate,
      availabilityEndDate: listing.availabilityEndDate,
      availabilityReview: listing.availabilityReview ?? null,
      pricePerPalletePerMonth: listing.pricePerPalletePerMonth,
      basePrice: listing.basePrice,
      volumeDiscounts: listing.volumeDiscountsPercentage ?? null,
      minimumVolume: listing.minimumVolume,
      longTermDiscounts: listing.longTermDiscountsPercentage,
      minimumDuration: listing.minimumDuration,
      inboundHandlingFee: listing.inboundHandlingFee ?? null,
      outboundHandlingFee: listing.outboundHandlingFee ?? null,
      transportType: listing.transportType,
      transportCoverageArea: listing.transportCoverageArea,
      transportPricing: listing.transportPricing,
      transportFee: listing.transportFee,
      createdAt: listing.createdAt,
      updatedAt: listing.updatedAt,
      images: listing.images?.map((img) => this.toListingImage(img)),
    };
  }

  static toPaginatedListingResponse(
    rows: ListingEntity[],
    total: number,
    page: number,
    limit: number,
  ): IPaginatedListingResponse {
    return {
      data: rows.map((row) => this.toListing(row)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static toUploadImagesResponse(
    listingId: string,
    images: ListingImageEntity[],
  ): IUploadListingImagesResponse {
    return {
      listingId,
      uploadedCount: images.length,
      images: images.map((img) => this.toListingImage(img)),
    };
  }
  static toListingSummary(listing: ListingEntity): ISellerListing {
    const bookedPallets =
      listing.bookings?.reduce((sum, b) => sum + b.numberOfPallets, 0) ?? 0;
    return {
      listingId: listing.id,
      warehouseLocation: listing.location,
      storageType: listing.storageType,
      pallets: listing.palletUnit ?? '',
      palletType: listing.palletType ?? null,
      availableCapacity:
        (listing.availablePaletteCapacity ?? 0) - bookedPallets,
      basePrice: listing.basePrice ?? 0,
      status: listing.isPublished ? 'ACTIVE' : 'DRAFT',
    };
  }

  static toSellerListingResponse(
    rows: ListingEntity[],
    total: number,
    page: number,
    limit: number,
    stats: {
      fullyBookedListings: number;
      activeListings: number;
      draftListings: number;
      totalAvailableCapacity: number;
    },
  ): ISellerListingResponse {
    return {
      data: rows.map((row) => this.toListingSummary(row)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        ...stats,
      },
    };
  }
}
