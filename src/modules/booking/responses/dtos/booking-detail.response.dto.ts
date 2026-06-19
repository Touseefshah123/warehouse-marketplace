import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BookingStatus } from '../../../../constants/enums/booking-type.enum';
import { BookingDisplayStatus } from '../../../../constants/enums/booking-display-status.enum';
import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';
import { BookingHandlingInventoryResponseDto } from './create-booking.response.dto';

export class PriceBreakdownDto {
  @ApiProperty({ example: 120, description: 'Rate per pallet per month (SAR)' })
  ratePerPallet: number;

  @ApiProperty({
    example: 6000,
    description: 'Monthly cost (pallets × rate) (SAR)',
  })
  monthlyCost: number;

  @ApiProperty({ example: 10, description: 'Duration in months' })
  durationMonths: number;

  @ApiProperty({
    example: '1 month 20 days',
    description: 'Human-readable booking duration',
  })
  durationLabel: string;

  @ApiProperty({
    example: 500,
    description: 'Inbound + outbound handling fees (SAR)',
  })
  handlingFees: number;

  @ApiProperty({
    example: 60500,
    description: 'Subtotal (monthlyCost × months + handling) (SAR)',
  })
  subtotal: number;

  @ApiProperty({ example: 60500, description: 'Amount due now (SAR)' })
  dueNow: number;
}

export class BookingDetailResponseDto {
  @ApiProperty({ example: 'c50fb434-f3a5-4a31-a4aa-a88048c8fb0d' })
  id: string;

  @ApiProperty({ example: '4cd9bbf5-6290-4e07-8407-7607a22b6a5b' })
  buyerId: string;

  @ApiProperty({ example: '6f884f86-a992-44da-b471-597b3c5deb72' })
  listingId: string;

  @ApiProperty({
    enum: PreferredStorageType,
    example: PreferredStorageType.COOL,
  })
  storageType: PreferredStorageType;

  @ApiProperty({ example: 50 })
  numberOfPallets: number;

  @ApiProperty({ example: '2026-03-01' })
  startDate: Date;

  @ApiProperty({ example: '2026-12-31' })
  endDate: Date;

  @ApiPropertyOptional({ example: 'Electronics', nullable: true })
  inventoryCategory?: string | null;

  @ApiPropertyOptional({ example: 'SKU-001', nullable: true })
  skuReferenceNumber?: string | null;

  @ApiProperty({ example: false })
  isFragile: boolean;

  @ApiProperty({ example: false })
  isTemperatureSensitive: boolean;

  @ApiProperty({ example: true })
  requiresInboundHandling: boolean;

  @ApiPropertyOptional({ example: '2026-03-01' })
  expectedInboundDate?: Date;

  @ApiProperty({ example: false })
  requiresOutboundHandling: boolean;

  @ApiPropertyOptional({ example: '2026-12-30' })
  expectedOutboundDate?: Date;

  @ApiProperty({ example: true })
  agreedToWarehouseRules: boolean;

  @ApiProperty({ example: true })
  agreedToCancellationPolicy: boolean;

  @ApiProperty({ enum: BookingStatus, example: BookingStatus.UPCOMING })
  status: BookingStatus;

  @ApiProperty({
    enum: BookingDisplayStatus,
    example: BookingDisplayStatus.ACTIVE,
    description: 'Computed display status for frontend badge',
  })
  displayStatus: BookingDisplayStatus;

  @ApiProperty({ example: '2026-02-16T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-02-16T10:00:00.000Z' })
  updatedAt: Date;

  @ApiPropertyOptional({ example: 'Riyadh North Facility' })
  warehouseLocation?: string;

  @ApiPropertyOptional({ example: 6000, description: 'Monthly cost (SAR)' })
  monthlyCost?: number;

  @ApiPropertyOptional({ type: PriceBreakdownDto })
  priceBreakdown?: PriceBreakdownDto;

  @ApiProperty({
    type: BookingHandlingInventoryResponseDto,
    isArray: true,
    description:
      'Handling-related inventory records linked to this booking, separated by inbound and outbound direction.',
  })
  inventories: BookingHandlingInventoryResponseDto[];
}
