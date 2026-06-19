import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BookingStatus } from '../../../../constants/enums/booking-type.enum';
import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';
import { BillingFrequency } from '../../../../constants/enums/payment-method.enum';
import {
  HandlingStatus,
  HandlingType,
} from '../../../../constants/enums/services.enum';

export class BookingPriceBreakdownResponseDto {
  @ApiProperty({ example: 120, description: 'Rate per pallet per month (SAR)' })
  ratePerPallet: number;

  @ApiProperty({
    example: 6000,
    description: 'Monthly cost (pallets × rate) (SAR)',
  })
  monthlyCost: number;

  @ApiProperty({ example: 1.6667, description: 'Duration in months' })
  durationMonths: number;

  @ApiProperty({
    example: 500,
    description: 'Inbound + outbound handling fees (SAR)',
  })
  handlingFees: number;

  @ApiProperty({ example: 0, description: 'Total discount applied (SAR)' })
  discountAmount: number;

  @ApiProperty({
    example: 10385,
    description: 'Subtotal after discounts + handling (SAR)',
  })
  subtotal: number;

  @ApiProperty({
    example: 10385,
    description: 'Total amount due now — use this as the payment amount (SAR)',
  })
  dueNow: number;

  @ApiProperty({
    enum: BillingFrequency,
    example: BillingFrequency.MONTHLY,
    description: 'Billing cycle selected by the buyer',
  })
  billingFrequency: BillingFrequency;

  @ApiProperty({
    example: 6600,
    description:
      'Charge per billing cycle including platform commission. ' +
      'DAILY = per-day cost, WEEKLY = per-week cost, MONTHLY = per-month cost, FULL = entire booking cost. ' +
      'Does not include one-time handling fees.',
  })
  cycleAmount: number;
}

export class BookingHandlingInventoryResponseDto {
  @ApiProperty({ enum: HandlingType, example: HandlingType.INBOUND })
  handlingType: HandlingType;

  @ApiPropertyOptional({ example: '2026-04-04', nullable: true })
  expectedDate?: Date | null;

  @ApiPropertyOptional({ example: 'Electronics', nullable: true })
  inventoryCategory?: string | null;

  @ApiPropertyOptional({ example: 'SKU-00123', nullable: true })
  skuReferenceNumber?: string | null;

  @ApiPropertyOptional({
    example: 10,
    nullable: true,
    description:
      'Booked pallet count attached to this inbound or outbound inventory record.',
  })
  quantity?: number | null;

  @ApiPropertyOptional({ example: 'BATCH-2024-01', nullable: true })
  batchNumber?: string | null;

  @ApiPropertyOptional({ example: '2027-01-01', nullable: true })
  expiryDate?: Date | null;

  @ApiPropertyOptional({ example: 'Handle with care', nullable: true })
  specialHandling?: string | null;

  @ApiPropertyOptional({ enum: HandlingStatus, nullable: true })
  handlingStatus?: HandlingStatus | null;

  @ApiPropertyOptional({ example: 'IN-2026-001', nullable: true })
  referenceNumber?: string | null;
}

export class CreateBookingResponseDto {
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

  @ApiPropertyOptional({ example: 'Frozen food', nullable: true })
  inventoryCategory?: string | null;

  @ApiPropertyOptional({ example: 'SKU-ABC-1001', nullable: true })
  skuReferenceNumber?: string | null;

  @ApiProperty({ example: false })
  isFragile: boolean;

  @ApiProperty({ example: true })
  isTemperatureSensitive: boolean;

  @ApiProperty({ example: true })
  agreedToWarehouseRules: boolean;

  @ApiProperty({ example: true })
  agreedToCancellationPolicy: boolean;

  @ApiProperty({ enum: BookingStatus, example: BookingStatus.INCOMPLETE })
  status: BookingStatus;

  @ApiProperty({ example: '2026-02-16T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-02-16T10:00:00.000Z' })
  updatedAt: Date;

  @ApiProperty({
    type: BookingPriceBreakdownResponseDto,
    description:
      'Price breakdown — use dueNow as the amount when calling the confirm-payment endpoint',
  })
  priceBreakdown: BookingPriceBreakdownResponseDto;

  @ApiProperty({
    type: BookingHandlingInventoryResponseDto,
    isArray: true,
    description:
      'Separate inventory records created for inbound and/or outbound handling within the same booking request.',
  })
  inventories: BookingHandlingInventoryResponseDto[];
}
