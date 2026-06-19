import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';
import { PalletUnits } from '../../../../constants/enums/pallet-units.enum';
import { PalletTypes } from '../../../../constants/enums/pallet-types.enum';
import { ReviewPeriod } from '../../../../constants/enums/review-period.enum';

export interface IListingImage {
  id: string;
  imageUrl: string;
}

export interface IGroupedDraftListingResponse {
  id: string;
  sellerId: string;
  isPublished: boolean;
  createdAt: string;
  location: {
    name: string;
    streetAddress: string;
    city: string;
    postcode: string;
    country: string;
    latitude?: number | null;
    longitude?: number | null;
    description: string;
    aboutFacility: string | null;
  };
  storageDetails: {
    storageType: PreferredStorageType | null;
    minimumTemperature: number | null;
    maximumTemperature: number | null;
    unitOfMeasurement: PalletUnits | null;
    palletType: PalletTypes | null;
    maxPalletHeight: number | null;
    allowedGeneralGoods: boolean | null;
    allowedHazardousGoods: boolean | null;
  };
  capacityAndAvailability: {
    totalPaletteCapacity: number | null;
    availablePaletteCapacity: number | null;
    minimumBookingQuantity: number | null;
    minimumDurationInNumberOfDays: number | null;
    availabilityStartDate: Date | null;
    availabilityEndDate: Date | null;
    availabilityReview: ReviewPeriod | null;
  };
  pricing: {
    basePrice: number | null;
    volumeDiscount: {
      available: boolean;
      minimumVolume: number | null;
      minimumVolumeThreshold: number | null;
      discountPercentage: number | null;
    };
    longTermDiscount: {
      available: boolean;
      minimumDuration: number | null;
      maximumDurationThreshold: number | null;
      discountPercentage: number | null;
    };
  };
  operationsAndSLAs: {
    inboundHandling: {
      supported: boolean;
      fee: number | null;
    };
    outboundHandling: {
      supported: boolean;
      fee: number | null;
    };
    transport: {
      required: boolean;
      type: string | null;
      coverageArea: string | null;
      pricing: number | null;
      fee: number | null;
    };
  };
  media: {
    images: IListingImage[];
  };
}
export interface IListingCapacity {
  id: string;
  sellerId: string;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  description: string;
  aboutFacility?: string | null;
  isPublished: boolean;
  storageType?: PreferredStorageType | null;
  palletUnit?: PalletUnits | null;
  palletType?: PalletTypes | null;
  maxPalletHeight?: number | null;
  maximumTemperature?: number | null;
  allowedGeneralGoods?: boolean | null;
  allowedHazardousMaterial?: boolean | null;
  totalPaletteCapacity?: number | null;
  availablePaletteCapacity?: number | null;
  minimumBookingQuantity?: number | null;
  minimumDurationInNumberOfDays?: number | null;
  availabilityStartDate?: Date | null;
  availabilityEndDate?: Date | null;
  availabilityReview?: ReviewPeriod | null;
  pricePerPalletePerMonth?: number | null;
  basePrice?: number | null;
  volumeDiscounts?: number | null;
  minimumVolume?: number | null;
  longTermDiscounts?: number | null;
  minimumDuration?: number | null;
  inboundHandlingFee?: number | null;
  outboundHandlingFee?: number | null;
  transportType?: string | null;
  transportCoverageArea?: string | null;
  transportPricing?: number | null;
  transportFee?: number | null;
  createdAt: Date;
  updatedAt: Date;
  images?: {
    id: string;
    imageUrl: string;
  }[];
}
export interface IListing {
  id: string;
  sellerId: string;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  description: string;
  aboutFacility?: string | null;
  isPublished: boolean;
  storageType?: PreferredStorageType | null;
  palletUnit?: PalletUnits | null;
  palletType?: PalletTypes | null;
  maxPalletHeight?: number | null;
  minimumTemperature?: number | null;
  maximumTemperature?: number | null;
  allowedGeneralGoods?: boolean | null;
  allowedHazardousMaterial?: boolean | null;
  totalPaletteCapacity?: number | null;
  availablePaletteCapacity?: number | null;
  minimumBookingQuantity?: number | null;
  minimumDurationInNumberOfDays?: number | null;
  availabilityStartDate?: Date | null;
  availabilityEndDate?: Date | null;
  availabilityReview?: ReviewPeriod | null;
  pricePerPalletePerMonth?: number | null;
  basePrice?: number | null;
  volumeDiscounts?: number | null;
  minimumVolume?: number | null;
  longTermDiscounts?: number | null;
  minimumDuration?: number | null;
  inboundHandlingFee?: number | null;
  outboundHandlingFee?: number | null;
  transportType?: string | null;
  transportCoverageArea?: string | null;
  transportPricing?: number | null;
  transportFee?: number | null;
  createdAt: Date;
  updatedAt: Date;
  images?: IListingImage[];
}
export interface ISellerListing {
  listingId: string;
  warehouseLocation: string;
  storageType?: PreferredStorageType | null;
  pallets: string;
  availableCapacity: number;
  basePrice: number;
  palletType?: PalletTypes | null;
  status: 'ACTIVE' | 'DRAFT';
}

export interface IPaginatedListingResponse {
  data: IListing[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface IUploadListingImagesResponse {
  listingId: string;
  uploadedCount: number;
  images: IListingImage[];
}

export interface AvailableListing {
  id: string;
  //   location: string;
  name: string;
  streetAddress: string;
  city: string;
  postcode: string;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
  description: string;
  aboutFacility?: string | null;
  storageType: string;
  totalPaletteCapacity: number;
  availablePaletteCapacity?: number | null;
  remainingPaletteCapacity: number;
  minimumBookingQuantity?: number | null;
  minimumDurationInNumberOfDays?: number | null;
  palletUnit?: string | null;
  palletType?: string | null;
  maxPalletHeight?: number | null;
  maximumTemperature?: number | null;
  allowedGeneralGoods?: boolean | null;
  allowedHazardousMaterial?: boolean | null;
  pricePerPalletePerMonth: number;
  basePrice: number;
  volumeDiscounts?: number | null;
  minimumVolume?: number | null;
  longTermDiscounts?: number | null;
  minimumDuration?: number | null;
  inboundHandlingFee?: number | null;
  outboundHandlingFee?: number | null;
  transportType?: string | null;
  transportCoverageArea?: string | null;
  transportPricing?: number | null;
  transportFee?: number | null;
  inboundHandling: boolean;
  outboundHandling: boolean;
  transport: boolean;
  availabilityStartDate: Date;
  availabilityEndDate: Date;
  availabilityReview?: ReviewPeriod | null;
  isWatchlisted: boolean;
  status: string;
  images?: IListingImage[];
  costDetails?: {
    storagePallets: number;
    ratePerPallet: number;
    monthlyCost: number;
    durationMonths: number;
    subtotal: number;
    volumeDiscountPercentage: number | null;
    minimumVolumeForDiscount: number | null;
    longTermDiscountPercentage: number | null;
    minimumDurationForDiscount: number | null;
  };
}

export interface AvailableListingsResponse {
  data: AvailableListing[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  startDate?: Date;
  endDate?: Date;
  requestedPallets: number | null;
}

export interface ICreateListingResponse {
  id: string;
  sellerId: string;
  //   location: string;
  name: string;
  streetAddress: string;
  city: string;
  postcode: string;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
  description: string;
  aboutFacility: string;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStorageDetailsResponse {
  id: string;
  storageType: PreferredStorageType;
  palletUnit: PalletUnits;
  palletType: PalletTypes;
  maxPalletHeight: number;
  minimumTemperature?: number | null;
  maximumTemperature?: number | null;
  allowedGeneralGoods: boolean;
  allowedHazardousMaterial: boolean;
  updatedAt: Date;
}

export interface ICapacityResponse {
  id: string;
  totalPaletteCapacity: number;
  availablePaletteCapacity: number;
  minimumBookingQuantity: number;
  minimumDurationInNumberOfDays: number;
  availabilityStartDate: Date;
  availabilityEndDate: Date;
  availabilityReview?: ReviewPeriod | null;
  updatedAt: Date;
}

export interface IPricingResponse {
  id: string;
  basePrice: number;
  pricePerPalletePerMonth: number;
  minimumVolumeDiscount?: number | null;
  volumeDiscountsPercentage?: number | null;
  minimumVolume?: number | null;
  maximumDurationDiscount?: number | null;
  longTermDiscountsPercentage?: number | null;
  minimumDuration?: number | null;

  updatedAt: Date;
}

export interface IOperationsResponse {
  id: string;
  inboundHandlingFee?: number | null;
  outboundHandlingFee?: number | null;
  transportType?: string | null;
  transportCoverageArea?: string | null;
  transportPricing?: number | null;
  transportFee?: number | null;
  updatedAt: Date;
}

export interface IPublishListingResponse {
  id: string;
  isPublished: boolean;
  updatedAt: Date;
}

export interface CapacityByStorageTypeRow {
  storageType: PreferredStorageType;
  totalCapacity: string;
}
