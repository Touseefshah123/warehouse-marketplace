import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import { PalletTypes } from '../../../constants/enums/pallet-types.enum';
import { PalletUnits } from '../../../constants/enums/pallet-units.enum';
import { ReviewPeriod } from '../../../constants/enums/review-period.enum';

export class ListingImageResponseDto {
  @ApiProperty({
    description: 'Listing image id',
    example: 'f0f0f0f0-a992-44da-b471-597b3c5deb00',
  })
  id: string;

  @ApiProperty({
    description: 'Public URL for the uploaded listing image',
    example: '/uploads/1740000000000-img1.jpg',
  })
  imageUrl: string;
}

export class ListingResponseDto {
  @ApiProperty({
    description: 'Listing id',
    example: '6f884f86-a992-44da-b471-597b3c5deb72',
  })
  id: string;

  @ApiProperty({
    description: 'Seller id derived from authenticated user',
    example: 'a4a7a16b-0610-4880-ad0a-bf429dc45930',
  })
  sellerId: string;

  @ApiProperty({ description: 'Listing location', example: 'Riyadh' })
  location: string;

  @ApiPropertyOptional({ example: 24.7136, nullable: true })
  latitude?: number | null;

  @ApiPropertyOptional({ example: 46.6753, nullable: true })
  longitude?: number | null;

  @ApiProperty({
    description: 'Listing short description',
    example: 'Cold storage facility with 24/7 monitoring.',
  })
  description: string;

  @ApiProperty({
    description: 'Facility details',
    example: 'CCTV, loading docks, forklift support.',
  })
  aboutFacility: string;

  @ApiProperty({ description: 'Published flag', example: false })
  isPublished: boolean;

  @ApiProperty({
    description: 'Storage type',
    enum: PreferredStorageType,
    example: PreferredStorageType.COOL,
  })
  storageType: PreferredStorageType;

  @ApiProperty({
    description: 'Pallet unit',
    enum: PalletUnits,
    example: PalletUnits.CUBIC_METER,
  })
  palletUnit: PalletUnits;

  @ApiProperty({
    description: 'Pallet type',
    enum: PalletTypes,
    example: PalletTypes.EURO,
  })
  palletType: PalletTypes;

  @ApiProperty({
    description: 'Attached listing images',
    type: [ListingImageResponseDto],
  })
  images?: ListingImageResponseDto[];
}

export class PaginationMetaResponseDto {
  @ApiProperty({ description: 'Total records', example: 50 })
  total: number;

  @ApiProperty({ description: 'Current page', example: 1 })
  page: number;

  @ApiProperty({ description: 'Items per page', example: 10 })
  limit: number;

  @ApiProperty({ description: 'Total pages', example: 5 })
  totalPages: number;
}

export class PaginatedListingResponseDto {
  @ApiProperty({ type: [ListingResponseDto] })
  data: ListingResponseDto[];

  @ApiProperty({ type: PaginationMetaResponseDto })
  meta: PaginationMetaResponseDto;
}

export class UploadListingImagesResponseDto {
  @ApiProperty({
    description: 'Listing id for uploaded images',
    example: '6f884f86-a992-44da-b471-597b3c5deb72',
  })
  listingId: string;

  @ApiProperty({ description: 'Number of images uploaded', example: 2 })
  uploadedCount: number;

  @ApiProperty({ type: [ListingImageResponseDto] })
  images: ListingImageResponseDto[];
}

export class AvailableListingQuoteResponseDto {
  @ApiProperty({
    example: 40,
    description: 'Pallets used for pricing (remaining available capacity)',
  })
  storagePallets: number;

  @ApiProperty({ example: 40, description: 'Rate per pallet per month' })
  ratePerPallet: number;

  @ApiProperty({ example: 1600, description: 'Monthly cost (storagePallets * ratePerPallet)' })
  monthlyCost: number;

  @ApiProperty({
    example: 3,
    description:
      'Duration in months. Uses calendar-month math when startDate/endDate are provided; otherwise defaults from listing.minimumDurationInNumberOfDays.',
  })
  durationMonths: number;

  @ApiProperty({ example: 4800, description: 'Subtotal (monthlyCost * durationMonths)' })
  subtotal: number;

  @ApiPropertyOptional({ example: 10, description: 'Volume discount percentage applied when minimumVolumeForDiscount is reached. Null if not configured.' })
  volumeDiscountPercentage: number | null;

  @ApiPropertyOptional({ example: 50, description: 'Minimum number of pallets required to qualify for the volume discount. Null if not configured.' })
  minimumVolumeForDiscount: number | null;

  @ApiPropertyOptional({ example: 15, description: 'Long-term discount percentage applied when minimumDurationForDiscount is reached. Null if not configured.' })
  longTermDiscountPercentage: number | null;

  @ApiPropertyOptional({ example: 3, description: 'Minimum duration in months required to qualify for the long-term discount. Null if not configured.' })
  minimumDurationForDiscount: number | null;
}

export class AvailableListingItemResponseDto {
  @ApiProperty({ example: '6f884f86-a992-44da-b471-597b3c5deb72' })
  id: string;

  @ApiProperty({ example: 'Riyadh' })
  location: string;

  @ApiPropertyOptional({ example: 24.7136, nullable: true })
  latitude?: number | null;

  @ApiPropertyOptional({ example: 46.6753, nullable: true })
  longitude?: number | null;

  @ApiProperty({ example: 'Cold storage facility with 24/7 monitoring.' })
  description: string;

  @ApiPropertyOptional({ example: 'CCTV, loading docks, forklift support.' })
  aboutFacility?: string | null;

  @ApiProperty({ enum: PreferredStorageType, example: PreferredStorageType.COOL })
  storageType: PreferredStorageType;

  @ApiProperty({ description: 'Total pallets seller offers', example: 500 })
  totalPaletteCapacity: number;

  @ApiProperty({ description: 'Pallets still available for booking', example: 350 })
  remainingPaletteCapacity: number;

  @ApiPropertyOptional({ enum: PalletUnits, example: PalletUnits.CUBIC_METER })
  palletUnit?: PalletUnits | null;

  @ApiPropertyOptional({ enum: PalletTypes, example: PalletTypes.EURO })
  palletType?: PalletTypes | null;

  @ApiPropertyOptional({ example: 150 })
  maxPalletHeight?: number | null;

  @ApiPropertyOptional({ example: -18, description: 'Maximum temperature in Centigrade' })
  maximumTemperature?: number | null;

  @ApiProperty({ example: 100 })
  pricePerPalletePerMonth: number;

  @ApiPropertyOptional({ example: 10 })
  minimumBookingQuantity?: number | null;

  @ApiPropertyOptional({ example: 30 })
  minimumDurationInNumberOfDays?: number | null;

  @ApiPropertyOptional({ example: true })
  allowedGeneralGoods?: boolean | null;

  @ApiPropertyOptional({ example: false })
  allowedHazardousMaterial?: boolean | null;

  @ApiPropertyOptional({ example: 10 })
  volumeDiscounts?: number | null;

  @ApiPropertyOptional({ example: 100 })
  minimumVolume?: number | null;

  @ApiPropertyOptional({ example: 15 })
  longTermDiscounts?: number | null;

  @ApiPropertyOptional({ example: 90 })
  minimumDuration?: number | null;

  @ApiPropertyOptional({ example: 25 })
  inboundHandlingFee?: number | null;

  @ApiPropertyOptional({ example: 25 })
  outboundHandlingFee?: number | null;

  @ApiPropertyOptional({ example: 'Truck' })
  transportType?: string | null;

  @ApiPropertyOptional({ example: 'Riyadh Region' })
  transportCoverageArea?: string | null;

  @ApiPropertyOptional({ example: 50 })
  transportPricing?: number | null;

  @ApiPropertyOptional({ example: 200 })
  transportFee?: number | null;

  @ApiProperty({ example: true, description: 'Whether inbound handling is available' })
  inboundHandling: boolean;

  @ApiProperty({ example: true, description: 'Whether outbound handling is available' })
  outboundHandling: boolean;

  @ApiProperty({ example: true, description: 'Whether transport is available' })
  transport: boolean;

  @ApiProperty({ example: 5000 })
  basePrice: number;

  @ApiProperty({ example: '2026-01-01' })
  availabilityStartDate: Date;

  @ApiProperty({ example: '2026-12-31' })
  availabilityEndDate: Date;

  @ApiPropertyOptional({ enum: ReviewPeriod, nullable: true })
  availabilityReview?: ReviewPeriod | null;

  @ApiProperty({
    type: Boolean,
    example: false,
    description: 'true if this listing is in the authenticated buyer watchlist, false otherwise',
  })
  isWatchlisted: boolean;

  @ApiProperty({ example: 'available' })
  status: string;

  @ApiPropertyOptional({ type: AvailableListingQuoteResponseDto })
  costDetails?: AvailableListingQuoteResponseDto;

  @ApiPropertyOptional({ type: [ListingImageResponseDto] })
  images?: ListingImageResponseDto[];
}

export class AvailableListingsResponseDto {
  @ApiProperty({ type: [AvailableListingItemResponseDto] })
  data: AvailableListingItemResponseDto[];

  @ApiProperty({ description: 'Total matching listings', example: 3 })
  total: number;

  @ApiProperty({ description: 'Current page', example: 1 })
  page: number;

  @ApiProperty({ description: 'Items per page', example: 10 })
  limit: number;

  @ApiProperty({ description: 'Total pages', example: 1 })
  totalPages: number;

  @ApiPropertyOptional({ example: '2026-03-01' })
  startDate?: Date;

  @ApiPropertyOptional({ example: '2026-06-01' })
  endDate?: Date;

  @ApiPropertyOptional({ example: 50, nullable: true })
  requestedPallets?: number | null;
}
