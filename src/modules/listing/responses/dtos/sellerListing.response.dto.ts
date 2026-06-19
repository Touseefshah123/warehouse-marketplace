import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';
import { PaginationMetaResponseDto } from '../../dtos/listing.response.dto';
export class SellerListingItemDto {
  @ApiProperty({ example: 'Riyadh' })
  warehouseLocation: string;

  @ApiPropertyOptional({
    enum: PreferredStorageType,
    example: PreferredStorageType.COOL,
  })
  storageType?: PreferredStorageType | null;

  @ApiProperty({
    description: 'Pallet unit type',
    example: 'EURO',
  })
  pallets: string;

  @ApiProperty({
    description: 'Available capacity after subtracting active bookings',
    example: 120,
  })
  availableCapacity: number;

  @ApiProperty({
    description: 'Base price per pallet per month',
    example: 5000,
  })
  basePrice: number;

  @ApiProperty({
    enum: ['ACTIVE', 'INACTIVE'],
    description: 'ACTIVE = published, INACTIVE = not published',
    example: 'ACTIVE',
  })
  status: string;
}

export class SellerListingMetaDto extends PaginationMetaResponseDto {
  @ApiProperty({
    description: 'Total published listings',
    example: 5,
  })
  activeListings: number;

  @ApiProperty({
    description: 'Total unpublished listings',
    example: 3,
  })
  draftListings: number;

  @ApiProperty({
    description: 'Published listings with no available capacity',
    example: 2,
  })
  fullyBookedListings: number;

  @ApiProperty({
    description: 'Sum of available capacity across all published listings',
    example: 200,
  })
  totalAvailableCapacity: number;
}

export class SellerListingResponseDto {
  @ApiProperty({ type: [SellerListingItemDto] })
  data: SellerListingItemDto[];

  @ApiProperty({ type: SellerListingMetaDto })
  meta: SellerListingMetaDto;
}
