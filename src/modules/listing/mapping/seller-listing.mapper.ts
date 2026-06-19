import { SellerListingDetailsDto } from '../responses/dtos/sellerListingDetails.response.dto';

export class SellerListingMapper {
  static toDetailsDto(
    listing: any,
    stats?: {
      totalBookings: number;
      activeBookings: number;
      occupiedPallets: number;
    },
  ): SellerListingDetailsDto {
    const totalCapacity = listing.totalPaletteCapacity ?? 0;
    const availableCapacity = listing.availablePaletteCapacity ?? 0;

    const occupiedPallets =
      stats?.occupiedPallets ?? totalCapacity - availableCapacity;

    const remainingPallets = availableCapacity;

    const utilization =
      totalCapacity > 0
        ? Math.round((occupiedPallets / totalCapacity) * 100)
        : 0;

    return {
      id: listing.id,

      /* ------------------------------- IMAGES ------------------------------- */
      images:
        listing.images?.map((img) => ({
          id: img.id,
          imageUrl: img.imageUrl,
        })) ?? [],

      /* ------------------------------ META DATA ----------------------------- */
      metaData: {
        name: listing.name,
        description: listing.description,
        aboutFacility: listing.aboutFacility,
      },

      /* ------------------------------ LOCATION ------------------------------ */
      location: {
        lat: listing.latitude ?? null,
        lng: listing.longitude ?? null,
        name: listing.location,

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

      /* -------------------------------- SPECS ------------------------------- */
      specs: {
        storage: {
          storageType: listing.storageType ?? null,
          status: this.getAvailabilityStatus(listing),
          palletUnit: listing.palletUnit ?? null,
          palletType: listing.palletType ?? null,
          maxPalletHeight: listing.maxPalletHeight ?? null,
          minimumTemperature: listing.minimumTemperature ?? null,
          maximumTemperature: listing.maximumTemperature ?? null,
          allowedGeneralGoods: listing.allowedGeneralGoods ?? null,
          allowedHazardousMaterial: listing.allowedHazardousMaterial ?? null,
        },

        capacity: {
          totalPalletCapacity: totalCapacity,
          availablePalletCapacity: availableCapacity,
          occupiedPalletCapacity: occupiedPallets,
          minimumBookingQuantity: listing.minimumBookingQuantity ?? null,
          minimumDurationInNumberOfDays:
            listing.minimumDurationInNumberOfDays ?? null,
          availabilityStartDate: listing.availabilityStartDate ?? null,
          availabilityEndDate: listing.availabilityEndDate ?? null,
        },

        pricing: {
          pricePerPalletPerMonth: listing.pricePerPalletePerMonth ?? null,
          basePrice: listing.basePrice ?? null,
          inboundHandlingFee: listing.inboundHandlingFee ?? null,
          outboundHandlingFee: listing.outboundHandlingFee ?? null,

          discounts: {
            volumeDiscountPercentage: listing.volumeDiscountsPercentage ?? null,
            minimumVolume: listing.minimumVolume ?? null,
            longTermDiscountPercentage:
              listing.longTermDiscountsPercentage ?? null,
            minimumDuration: listing.minimumDuration ?? null,
          },
        },

        transport: {
          transportType: listing.transportType ?? null,
          transportCoverageArea: listing.transportCoverageArea ?? null,
          transportFee: listing.transportFee ?? null,
          transportPricing:
            listing.transportPricing != null ? 'Per trip' : null,
        },
      },

      /* -------------------------------- STATS ------------------------------- */
      stats: {
        totalBookings: stats?.totalBookings ?? 0,
        activeBookings: stats?.activeBookings ?? 0,
        occupiedPallets: occupiedPallets,
        remainingPallets: remainingPallets,
        utilizationPercentage: utilization,
      },

      /* -------------------------------- FLAGS ------------------------------- */
      flags: {
        isPublished: listing.isPublished,
        isDraft: !listing.isPublished,
        isAvailable: remainingPallets > 0,
        isFullyBooked: remainingPallets <= 0,
        isVerified: true, // TODO: replace with seller verification later
      },

      createdAt: listing.createdAt,
      updatedAt: listing.updatedAt,
    };
  }

  /* ------------------------ HELPER: AVAILABILITY ------------------------ */

  private static getAvailabilityStatus(listing: any): string {
    const now = new Date();

    if (
      listing.availabilityStartDate &&
      new Date(listing.availabilityStartDate) > now
    ) {
      return 'UPCOMING';
    }

    if (
      listing.availabilityEndDate &&
      new Date(listing.availabilityEndDate) < now
    ) {
      return 'EXPIRED';
    }

    if ((listing.availablePaletteCapacity ?? 0) <= 0) {
      return 'FULLY_BOOKED';
    }

    return 'AVAILABLE';
  }
}
