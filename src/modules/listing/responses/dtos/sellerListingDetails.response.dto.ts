import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PreferredStorageType } from 'src/constants/enums/preferred-storage.enum';
import { PalletTypes } from 'src/constants/enums/pallet-types.enum';
import { PalletUnits } from 'src/constants/enums/pallet-units.enum';

/* -------------------------------------------------------------------------- */
/*                                   IMAGES                                   */
/* -------------------------------------------------------------------------- */

class ListingImageDto {
  @ApiProperty({ example: 'img-uuid-123' })
  id: string;

  @ApiProperty({
    example: 'https://cdn.example.com/listings/warehouse-1.jpg',
  })
  imageUrl: string;
}

/* -------------------------------------------------------------------------- */
/*                                 META DATA                                  */
/* -------------------------------------------------------------------------- */

class ListingMetaDataDto {
  @ApiProperty({
    example: 'Riyadh North Industrial Cold Storage Facility',
  })
  name: string;

  @ApiPropertyOptional({
    example: 'Secure, temperature-controlled warehouse with monthly plans.',
    nullable: true,
  })
  description: string | null;

  @ApiPropertyOptional({
    example:
      'Professionally managed warehouse with loading docks and modern security systems.',
    nullable: true,
  })
  aboutFacility: string | null;
}

/* -------------------------------------------------------------------------- */
/*                                  LOCATION                                  */
/* -------------------------------------------------------------------------- */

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

class NearbyDto {
  @ApiPropertyOptional({
    example: '18 km',
    nullable: true,
  })
  cityCenter: string | null;

  @ApiPropertyOptional({
    example: '22 km',
    nullable: true,
  })
  airportDistance: string | null;

  @ApiPropertyOptional({
    example: 'Direct',
    nullable: true,
  })
  highwayAccess: string | null;
}

class ListingLocationDto {
  @ApiPropertyOptional({ example: 24.7136, nullable: true })
  lat: number | null;

  @ApiPropertyOptional({ example: 46.6753, nullable: true })
  lng: number | null;

  @ApiProperty({
    example: 'Riyadh 2nd Industrial City',
  })
  name: string;

  @ApiProperty({ type: AddressDto })
  address: AddressDto;

  @ApiProperty({ type: NearbyDto })
  nearby: NearbyDto;
}

/* -------------------------------------------------------------------------- */
/*                                    SPECS                                   */
/* -------------------------------------------------------------------------- */

class StorageSpecsDto {
  @ApiPropertyOptional({
    enum: PreferredStorageType,
    nullable: true,
  })
  storageType: PreferredStorageType | null;

  @ApiProperty({
    example: 'AVAILABLE',
  })
  status: string;

  @ApiPropertyOptional({
    enum: PalletUnits,
    nullable: true,
  })
  palletUnit: PalletUnits | null;

  @ApiPropertyOptional({
    enum: PalletTypes,
    nullable: true,
  })
  palletType: PalletTypes | null;

  @ApiPropertyOptional({
    example: 1.6,
    nullable: true,
  })
  maxPalletHeight: number | null;

  @ApiPropertyOptional({
    example: 15,
    nullable: true,
  })
  minimumTemperature: number | null;

  @ApiPropertyOptional({
    example: 25,
    nullable: true,
  })
  maximumTemperature: number | null;

  @ApiPropertyOptional({
    example: true,
    nullable: true,
  })
  allowedGeneralGoods: boolean | null;

  @ApiPropertyOptional({
    example: false,
    nullable: true,
  })
  allowedHazardousMaterial: boolean | null;
}

class CapacitySpecsDto {
  @ApiPropertyOptional({
    example: 480,
    nullable: true,
  })
  totalPalletCapacity: number | null;

  @ApiPropertyOptional({
    example: 120,
    nullable: true,
  })
  availablePalletCapacity: number | null;

  @ApiPropertyOptional({
    example: 360,
    nullable: true,
  })
  occupiedPalletCapacity: number | null;

  @ApiPropertyOptional({
    example: 50,
    nullable: true,
  })
  minimumBookingQuantity: number | null;

  @ApiPropertyOptional({
    example: 30,
    nullable: true,
  })
  minimumDurationInNumberOfDays: number | null;

  @ApiPropertyOptional({
    example: '2026-01-01',
    nullable: true,
  })
  availabilityStartDate: string | null;

  @ApiPropertyOptional({
    example: '2026-12-31',
    nullable: true,
  })
  availabilityEndDate: string | null;
}

class DiscountsDto {
  @ApiPropertyOptional({
    example: 10,
    nullable: true,
  })
  volumeDiscountPercentage: number | null;

  @ApiPropertyOptional({
    example: 50,
    nullable: true,
  })
  minimumVolume: number | null;

  @ApiPropertyOptional({
    example: 15,
    nullable: true,
  })
  longTermDiscountPercentage: number | null;

  @ApiPropertyOptional({
    example: 180,
    nullable: true,
  })
  minimumDuration: number | null;
}

class PricingSpecsDto {
  @ApiPropertyOptional({
    example: 180,
    nullable: true,
  })
  pricePerPalletPerMonth: number | null;

  @ApiPropertyOptional({
    example: 10000,
    nullable: true,
  })
  basePrice: number | null;

  @ApiPropertyOptional({
    example: 30,
    nullable: true,
  })
  inboundHandlingFee: number | null;

  @ApiPropertyOptional({
    example: 20,
    nullable: true,
  })
  outboundHandlingFee: number | null;

  @ApiProperty({
    type: DiscountsDto,
  })
  discounts: DiscountsDto;
}

class TransportSpecsDto {
  @ApiPropertyOptional({
    example: 'Inbound & Outbound',
    nullable: true,
  })
  transportType: string | null;

  @ApiPropertyOptional({
    example: 'Local (within city)',
    nullable: true,
  })
  transportCoverageArea: string | null;

  @ApiPropertyOptional({
    example: 250,
    nullable: true,
  })
  transportFee: number | null;

  @ApiPropertyOptional({
    example: 'Per trip',
    nullable: true,
  })
  transportPricing: string | null;
}

class ListingSpecsDto {
  @ApiProperty({ type: StorageSpecsDto })
  storage: StorageSpecsDto;

  @ApiProperty({ type: CapacitySpecsDto })
  capacity: CapacitySpecsDto;

  @ApiProperty({ type: PricingSpecsDto })
  pricing: PricingSpecsDto;

  @ApiProperty({ type: TransportSpecsDto })
  transport: TransportSpecsDto;
}

/* -------------------------------------------------------------------------- */
/*                                    STATS                                   */
/* -------------------------------------------------------------------------- */

class ListingStatsDto {
  @ApiProperty({ example: 4 })
  totalBookings: number;

  @ApiProperty({ example: 2 })
  activeBookings: number;

  @ApiProperty({ example: 360 })
  occupiedPallets: number;

  @ApiProperty({ example: 120 })
  remainingPallets: number;

  @ApiProperty({ example: 75 })
  utilizationPercentage: number;
}

/* -------------------------------------------------------------------------- */
/*                                    FLAGS                                   */
/* -------------------------------------------------------------------------- */

class ListingFlagsDto {
  @ApiProperty({ example: true })
  isPublished: boolean;

  @ApiProperty({ example: false })
  isDraft: boolean;

  @ApiProperty({ example: true })
  isAvailable: boolean;

  @ApiProperty({ example: false })
  isFullyBooked: boolean;

  @ApiProperty({ example: true })
  isVerified: boolean;
}

/* -------------------------------------------------------------------------- */
/*                               MAIN RESPONSE DTO                            */
/* -------------------------------------------------------------------------- */

export class SellerListingDetailsDto {
  @ApiProperty({
    example: '6f884f86-a992-44da-b471-597b3c5deb72',
  })
  id: string;

  @ApiProperty({
    type: [ListingImageDto],
  })
  images: ListingImageDto[];

  @ApiProperty({
    type: ListingMetaDataDto,
  })
  metaData: ListingMetaDataDto;

  @ApiProperty({
    type: ListingLocationDto,
  })
  location: ListingLocationDto;

  @ApiProperty({
    type: ListingSpecsDto,
  })
  specs: ListingSpecsDto;

  @ApiProperty({
    type: ListingStatsDto,
  })
  stats: ListingStatsDto;

  @ApiProperty({
    type: ListingFlagsDto,
  })
  flags: ListingFlagsDto;

  @ApiProperty({
    example: '2026-05-07T10:00:00.000Z',
  })
  createdAt: string;

  @ApiProperty({
    example: '2026-05-10T08:00:00.000Z',
  })
  updatedAt: string;
}
