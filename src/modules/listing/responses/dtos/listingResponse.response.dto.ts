import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';
import { PalletTypes } from '../../../../constants/enums/pallet-types.enum';
import { PalletUnits } from '../../../../constants/enums/pallet-units.enum';
import { ReviewPeriod } from '../../../../constants/enums/review-period.enum';

export class ListingImageResponseDto {
  @ApiProperty({ example: 'f0f0f0f0-a992-44da-b471-597b3c5deb00' })
  id: string;

  @ApiProperty({ example: '/uploads/1740000000000-img1.jpg' })
  imageUrl: string;
}

export class GroupedDraftLocationResponseDto {
  @ApiProperty({ example: 'Riyadh Cold Storage Hub' })
  name: string;

  @ApiProperty({ example: '123 King Fahd Rd' })
  streetAddress: string;

  @ApiProperty({ example: 'Riyadh' })
  city: string;

  @ApiProperty({ example: '12345' })
  postcode: string;

  @ApiProperty({ example: 'Saudi Arabia' })
  country: string;

  @ApiPropertyOptional({ example: 24.7136, nullable: true })
  latitude?: number | null;

  @ApiPropertyOptional({ example: 46.6753, nullable: true })
  longitude?: number | null;

  @ApiProperty({ example: 'Cold storage facility with 24/7 monitoring.' })
  description: string;

  @ApiPropertyOptional({ example: 'CCTV, loading docks, forklift support.' })
  aboutFacility: string | null;
}

export class GroupedDraftStorageDetailsResponseDto {
  @ApiPropertyOptional({
    enum: PreferredStorageType,
    example: PreferredStorageType.COOL,
  })
  storageType: PreferredStorageType | null;

  @ApiPropertyOptional({ example: null, nullable: true })
  minimumTemperature: number | null;

  @ApiPropertyOptional({
    example: -18,
    description: 'Maximum temperature in Centigrade',
    nullable: true,
  })
  maximumTemperature: number | null;

  @ApiPropertyOptional({ enum: PalletUnits, example: PalletUnits.CUBIC_METER })
  unitOfMeasurement: PalletUnits | null;

  @ApiPropertyOptional({ enum: PalletTypes, example: PalletTypes.EURO })
  palletType: PalletTypes | null;

  @ApiPropertyOptional({ example: 180, nullable: true })
  maxPalletHeight: number | null;

  @ApiPropertyOptional({ example: true, nullable: true })
  allowedGeneralGoods: boolean | null;

  @ApiPropertyOptional({ example: false, nullable: true })
  allowedHazardousGoods: boolean | null;
}

export class GroupedDraftCapacityAvailabilityResponseDto {
  @ApiPropertyOptional({ example: 1200, nullable: true })
  totalPaletteCapacity: number | null;

  @ApiPropertyOptional({ example: 900, nullable: true })
  availablePaletteCapacity: number | null;

  @ApiPropertyOptional({ example: 50, nullable: true })
  minimumBookingQuantity: number | null;

  @ApiPropertyOptional({ example: 30, nullable: true })
  minimumDurationInNumberOfDays: number | null;

  @ApiPropertyOptional({ example: '2026-03-01', nullable: true })
  availabilityStartDate: Date | null;

  @ApiPropertyOptional({ example: '2026-12-31', nullable: true })
  availabilityEndDate: Date | null;

  @ApiPropertyOptional({ enum: ReviewPeriod, nullable: true })
  availabilityReview: ReviewPeriod | null;
}

export class GroupedDraftVolumeDiscountResponseDto {
  @ApiProperty({ example: true })
  available: boolean;

  @ApiPropertyOptional({ example: 100, nullable: true })
  minimumVolume: number | null;

  @ApiPropertyOptional({ example: 10, nullable: true })
  minimumVolumeThreshold: number | null;

  @ApiPropertyOptional({ example: 15, nullable: true })
  discountPercentage: number | null;
}

export class GroupedDraftLongTermDiscountResponseDto {
  @ApiProperty({ example: true })
  available: boolean;

  @ApiPropertyOptional({ example: 90, nullable: true })
  minimumDuration: number | null;

  @ApiPropertyOptional({ example: 90, nullable: true })
  maximumDurationThreshold: number | null;

  @ApiPropertyOptional({ example: 10, nullable: true })
  discountPercentage: number | null;
}

export class GroupedDraftPricingResponseDto {
  @ApiPropertyOptional({ example: 10000, nullable: true })
  basePrice: number | null;

  @ApiProperty({ type: GroupedDraftVolumeDiscountResponseDto })
  volumeDiscount: GroupedDraftVolumeDiscountResponseDto;

  @ApiProperty({ type: GroupedDraftLongTermDiscountResponseDto })
  longTermDiscount: GroupedDraftLongTermDiscountResponseDto;
}

export class GroupedDraftHandlingResponseDto {
  @ApiProperty({ example: true })
  supported: boolean;

  @ApiPropertyOptional({ example: 25, nullable: true })
  fee: number | null;
}

export class GroupedDraftTransportResponseDto {
  @ApiProperty({ example: true })
  required: boolean;

  @ApiPropertyOptional({ example: 'Truck', nullable: true })
  type: string | null;

  @ApiPropertyOptional({ example: 'Riyadh Region', nullable: true })
  coverageArea: string | null;

  @ApiPropertyOptional({ example: 50, nullable: true })
  pricing: number | null;

  @ApiPropertyOptional({ example: 200, nullable: true })
  fee: number | null;
}

export class GroupedDraftOperationsAndSlasResponseDto {
  @ApiProperty({ type: GroupedDraftHandlingResponseDto })
  inboundHandling: GroupedDraftHandlingResponseDto;

  @ApiProperty({ type: GroupedDraftHandlingResponseDto })
  outboundHandling: GroupedDraftHandlingResponseDto;

  @ApiProperty({ type: GroupedDraftTransportResponseDto })
  transport: GroupedDraftTransportResponseDto;
}

// id: string;
//   sellerId: string;
//   isPublished: boolean;
//   createdAt: string;
export class GroupedDraftListingResponseDto {
  @ApiProperty({ example: '6f884f86-a992-44da-b471-597b3c5deb72' })
  id: string;

  @ApiProperty({ example: 'a4a7a16b-0610-4880-ad0a-bf429dc45930' })
  sellerId: string;

  @ApiProperty({ example: false })
  isPublished: boolean;

  @ApiProperty({ example: '2026-01-01T00:00:00.000Z' })
  createdAt: string;

  @ApiProperty({ type: GroupedDraftLocationResponseDto })
  location: GroupedDraftLocationResponseDto;

  @ApiProperty({ type: GroupedDraftStorageDetailsResponseDto })
  storageDetails: GroupedDraftStorageDetailsResponseDto;

  @ApiProperty({ type: GroupedDraftCapacityAvailabilityResponseDto })
  capacityAndAvailability: GroupedDraftCapacityAvailabilityResponseDto;

  @ApiProperty({ type: GroupedDraftPricingResponseDto })
  pricing: GroupedDraftPricingResponseDto;

  @ApiProperty({ type: GroupedDraftOperationsAndSlasResponseDto })
  operationsAndSLAs: GroupedDraftOperationsAndSlasResponseDto;

  @ApiProperty({ type: [ListingImageResponseDto] })
  images: ListingImageResponseDto[];
}

export class ListingResponseDto {
  @ApiProperty({ example: '6f884f86-a992-44da-b471-597b3c5deb72' })
  id: string;

  @ApiProperty({ example: 'a4a7a16b-0610-4880-ad0a-bf429dc45930' })
  sellerId: string;

  @ApiProperty({ example: 'Riyadh' })
  location: string;

  @ApiProperty({ example: 'Riyadh Cold Storage Hub' })
  name: string;

  @ApiProperty({ example: '123 King Fahd Rd' })
  streetAddress: string;

  @ApiProperty({ example: 'Riyadh' })
  city: string;

  @ApiProperty({ example: '12345' })
  postcode: string;

  @ApiProperty({ example: 'Saudi Arabia' })
  country: string;

  @ApiPropertyOptional({ example: 24.7136, nullable: true })
  latitude?: number | null;

  @ApiPropertyOptional({ example: 46.6753, nullable: true })
  longitude?: number | null;

  @ApiProperty({ example: 'Cold storage facility with 24/7 monitoring.' })
  description: string;

  @ApiPropertyOptional({ example: 'CCTV, loading docks, forklift support.' })
  aboutFacility?: string | null;

  @ApiProperty({ example: false })
  isPublished: boolean;

  @ApiPropertyOptional({
    enum: PreferredStorageType,
    example: PreferredStorageType.COOL,
  })
  storageType?: PreferredStorageType | null;

  @ApiPropertyOptional({ enum: PalletUnits, example: PalletUnits.CUBIC_METER })
  palletUnit?: PalletUnits | null;

  @ApiPropertyOptional({ enum: PalletTypes, example: PalletTypes.EURO })
  palletType?: PalletTypes | null;

  @ApiPropertyOptional({ example: 180 })
  maxPalletHeight?: number | null;

  @ApiPropertyOptional({
    example: -18,
    description: 'Maximum temperature in Centigrade',
  })
  maximumTemperature?: number | null;

  @ApiPropertyOptional({ example: true })
  allowedGeneralGoods?: boolean | null;

  @ApiPropertyOptional({ example: false })
  allowedHazardousMaterial?: boolean | null;

  @ApiPropertyOptional({ example: 1200 })
  totalPaletteCapacity?: number | null;

  @ApiPropertyOptional({ example: 900 })
  availablePaletteCapacity?: number | null;

  @ApiPropertyOptional({ example: 50 })
  minimumBookingQuantity?: number | null;

  @ApiPropertyOptional({ example: 30 })
  minimumDurationInNumberOfDays?: number | null;

  @ApiPropertyOptional({ example: '2026-03-01' })
  availabilityStartDate?: Date | null;

  @ApiPropertyOptional({ example: '2026-12-31' })
  availabilityEndDate?: Date | null;

  @ApiPropertyOptional({ enum: ReviewPeriod, nullable: true })
  availabilityReview?: ReviewPeriod | null;

  @ApiPropertyOptional({ example: 120 })
  pricePerPalletePerMonth?: number | null;

  @ApiPropertyOptional({ example: 10000 })
  basePrice?: number | null;

  @ApiPropertyOptional({
    example: 100,
    description: 'Minimum pallets required to qualify for a volume discount',
  })
  minimumVolumeDiscount?: number | null;

  @ApiPropertyOptional({
    example: 10,
    description:
      'Volume discount percentage applied when minimumVolumeDiscount is met',
  })
  volumeDiscountsPercentage?: number | null;

  @ApiPropertyOptional({ example: 100 })
  minimumVolume?: number | null;

  @ApiPropertyOptional({
    example: 90,
    description:
      'Maximum booking duration (in days) required to qualify for a long-term discount',
  })
  maximumDurationDiscount?: number | null;

  @ApiPropertyOptional({
    example: 15,
    description:
      'Long-term discount percentage applied when maximumDurationDiscount is met',
  })
  longTermDiscountsPercentage?: number | null;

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

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional({ type: [ListingImageResponseDto] })
  images?: ListingImageResponseDto[];
}
