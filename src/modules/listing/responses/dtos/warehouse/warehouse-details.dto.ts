// warehouse-details.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PreferredStorageType } from 'src/constants/enums/preferred-storage.enum';
import { PalletTypes } from 'src/constants/enums/pallet-types.enum';
import { PalletUnits } from 'src/constants/enums/pallet-units.enum';

// ----- IMAGE ---------------------------------------------------------
class WarehouseImageDto {
  @ApiProperty({ example: 'img-uuid-123' })
  id: string;

  @ApiProperty({ example: 'https://cdn.example.com/warehouse/img.jpg' })
  imageUrl: string;
}

// ----- METADATA ---------------------------------------------------------
class WarehouseMetaDataDto {
  @ApiProperty({ example: 'Riyadh Cold Storage Hub' })
  name: string;

  @ApiPropertyOptional({
    example: 'Cold storage facility with 24/7 monitoring.',
    nullable: true,
  })
  description: string | null;

  @ApiPropertyOptional({
    example: 'CCTV, loading docks, forklift support.',
    nullable: true,
  })
  aboutFacility: string | null;
}

// ---------------------------- LOCATION Start ----------------------------

// ----- Address
class AddressDto {
  @ApiPropertyOptional({ nullable: true })
  line1: string | null;

  @ApiPropertyOptional({ nullable: true })
  line2: string | null;

  @ApiPropertyOptional({ nullable: true })
  city: string | null;

  @ApiPropertyOptional({ nullable: true })
  state: string | null;

  @ApiPropertyOptional({ nullable: true })
  country: string | null;

  @ApiPropertyOptional({ nullable: true })
  zipCode: string | null;
}

// ----- Nearby
class NearbyDto {
  @ApiPropertyOptional({ nullable: true })
  cityCenter: string | null;

  @ApiPropertyOptional({ nullable: true })
  airportDistance: string | null;

  @ApiPropertyOptional({ nullable: true })
  highwayAccess: string | null;
}
// ----- Location
class WarehouseLocationDto {
  @ApiProperty({ example: 24.7136 })
  lat: number | undefined;

  @ApiProperty({ example: 46.6753 })
  lng: number | undefined;

  @ApiProperty({ example: 'Riyadh' })
  name: string;

  @ApiProperty({ type: AddressDto })
  address: AddressDto;

  @ApiProperty({ type: NearbyDto })
  nearby: NearbyDto;
}

// ---------------------------- LOCATION End ----------------------------

// ---------------------------- SPECS Start ----------------------------

// ------ Storage Specs
class StorageSpecsDto {
  @ApiPropertyOptional({ enum: PreferredStorageType, nullable: true })
  storageType: PreferredStorageType | null;

  @ApiProperty({
    example: 'AVAILABLE',
    description: 'Derived from availability dates',
  })
  status: string;

  @ApiPropertyOptional({ enum: PalletUnits, nullable: true })
  palletUnit: PalletUnits | null;

  @ApiPropertyOptional({ enum: PalletTypes, nullable: true })
  palletType: PalletTypes | null;

  @ApiPropertyOptional({ example: 180, nullable: true })
  maxPalletHeight: number | null;

  @ApiPropertyOptional({ example: -18, nullable: true })
  maximumTemperature: number | null;

  @ApiPropertyOptional({ example: true, nullable: true })
  allowedGeneralGoods: boolean | null;

  @ApiPropertyOptional({ example: false, nullable: true })
  allowedHazardousMaterial: boolean | null;
}

// ------- Capacity Specs
class CapacitySpecsDto {
  @ApiPropertyOptional({ example: 1200, nullable: true })
  totalPalletCapacity: number | null;

  @ApiPropertyOptional({ example: 900, nullable: true })
  availablePalletCapacity: number | null;

  @ApiPropertyOptional({
    example: 300,
    nullable: true,
    description:
      'Computed at request time from listing capacity minus active booked pallets',
  })
  remainingPalletCapacity: number | null;

  @ApiPropertyOptional({ example: 50, nullable: true })
  minimumBookingQuantity: number | null;

  @ApiPropertyOptional({ example: 30, nullable: true })
  minimumDurationInNumberOfDays: number | null;

  @ApiPropertyOptional({ example: '2026-03-01', nullable: true })
  availabilityStartDate: string | null;

  @ApiPropertyOptional({ example: '2026-12-31', nullable: true })
  availabilityEndDate: string | null;
}

// ------- Discounts Specs
class DiscountsDto {
  @ApiPropertyOptional({ example: 10, nullable: true })
  volumeDiscounts: number | null;

  @ApiPropertyOptional({ example: 100, nullable: true })
  minimumVolume: number | null;

  @ApiPropertyOptional({ example: 15, nullable: true })
  longTermDiscounts: number | null;

  @ApiPropertyOptional({ example: 90, nullable: true })
  minimumDuration: number | null;
}

// ------- Cost Details Specs
class CostDetailsDto {
  @ApiPropertyOptional({ nullable: true })
  storagePallets: number | null;

  @ApiPropertyOptional({ nullable: true })
  ratePerPallet: number | null;

  @ApiPropertyOptional({ nullable: true })
  monthlyCost: number | null;

  @ApiPropertyOptional({ nullable: true })
  durationMonths: number | null;

  @ApiPropertyOptional({ nullable: true })
  subtotal: number | null;

  @ApiPropertyOptional({ nullable: true })
  volumeDiscountPercentage: number | null;

  @ApiPropertyOptional({ nullable: true })
  minimumVolumeForDiscount: number | null;

  @ApiPropertyOptional({ nullable: true })
  longTermDiscountPercentage: number | null;

  @ApiPropertyOptional({ nullable: true })
  minimumDurationForDiscount: number | null;
}

// ------- Pricing Specs
class PricingSpecsDto {
  @ApiPropertyOptional({ example: 120, nullable: true })
  pricePerPalletPerMonth: number | null;

  @ApiPropertyOptional({ example: 10000, nullable: true })
  basePrice: number | null;

  @ApiPropertyOptional({ example: 25, nullable: true })
  inboundHandlingFee: number | null;

  @ApiPropertyOptional({ example: 25, nullable: true })
  outboundHandlingFee: number | null;

  @ApiProperty({ type: DiscountsDto })
  discounts: DiscountsDto;

  @ApiProperty({ type: CostDetailsDto })
  costDetails: CostDetailsDto;
}

// ------- Transport Specs
class TransportSpecsDto {
  @ApiPropertyOptional({ example: 'Truck', nullable: true })
  transportType: string | null;

  @ApiPropertyOptional({ example: 'Riyadh Region', nullable: true })
  transportCoverageArea: string | null;

  @ApiPropertyOptional({ example: 50, nullable: true })
  transportPricing: number | null;

  @ApiPropertyOptional({ example: 200, nullable: true })
  transportFee: number | null;
}

// -------Specs
class WarehouseSpecsDto {
  @ApiProperty({ type: StorageSpecsDto })
  storage: StorageSpecsDto;

  @ApiProperty({ type: CapacitySpecsDto })
  capacity: CapacitySpecsDto;

  @ApiProperty({ type: PricingSpecsDto })
  pricing: PricingSpecsDto;

  @ApiProperty({ type: TransportSpecsDto })
  transport: TransportSpecsDto;
}

// ---------------------------- SPECS End ----------------------------

// ----- RATING AND REVIEWS ---------------------------------------------------------
class RatingAndReviewsDto {
  @ApiProperty({ example: 42 })
  total: number;

  @ApiProperty({ example: 4.5 })
  averageRating: number;
}

// ----- FLAGS ---------------------------------------------------------
class WarehouseFlagsDto {
  @ApiProperty({ example: false })
  isWatchlisted: boolean;

  @ApiProperty({ example: true })
  isAvailable: boolean;

  @ApiProperty({ example: true })
  isVerified: boolean;
}

export class WarehouseDetailsDto {
  @ApiProperty({ example: '6f884f86-a992-44da-b471-597b3c5deb72' })
  id: string;

  @ApiProperty({ type: [WarehouseImageDto] })
  images: WarehouseImageDto[];

  @ApiProperty({ type: WarehouseMetaDataDto })
  metaData: WarehouseMetaDataDto;

  @ApiProperty({ type: WarehouseSpecsDto })
  specs: WarehouseSpecsDto;

  @ApiProperty({ type: WarehouseLocationDto })
  location: WarehouseLocationDto;

  @ApiProperty({ type: RatingAndReviewsDto })
  ratingAndReviews: RatingAndReviewsDto;

  @ApiProperty({ type: WarehouseFlagsDto })
  flags: WarehouseFlagsDto;
}
