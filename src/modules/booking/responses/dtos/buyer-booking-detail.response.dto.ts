import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BookingStatus } from '../../../../constants/enums/booking-type.enum';
import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';
import { BillingCycle } from '../../../../constants/enums/billing-cycle.enum';
import { PaymentMethod } from '../../../../constants/enums/payment-method.enum';

export class BuyerBookingDetailResponseDto {
  @ApiProperty({ example: 'c50fb434-f3a5-4a31-a4aa-a88048c8fb0d' })
  id: string;

  @ApiProperty({
    example: 'Riyadh North Facility',
    description: 'Warehouse location',
  })
  warehouseLocation: string;

  @ApiProperty({
    type: [String],
    example: [
      'https://cdn.example.com/warehouses/riyadh-north-1.jpg',
      'https://cdn.example.com/warehouses/riyadh-north-2.jpg',
    ],
    description: 'Warehouse image URLs',
  })
  warehouseImages: string[];

  @ApiProperty({
    enum: PreferredStorageType,
    example: PreferredStorageType.DRY_AMBIENT,
  })
  storageType: PreferredStorageType;

  @ApiProperty({ enum: BookingStatus, example: BookingStatus.UPCOMING })
  status: BookingStatus;

  @ApiProperty({ example: '2026-03-01' })
  startDate: Date;

  @ApiProperty({ example: '2026-12-31' })
  endDate: Date;

  @ApiProperty({
    example: 50,
    description: 'Total capacity reserved within the booking',
  })
  capacity: number;

  @ApiPropertyOptional({ example: 10, description: 'Currently used capacity' })
  currentlyUsed?: number;

  @ApiPropertyOptional({ example: 50, description: 'Allocated capacity' })
  allocated?: number;

  @ApiPropertyOptional({
    example: 40,
    description: 'Available capacity within the booking',
  })
  availableWithinBooking?: number;

  @ApiProperty({ example: 1, description: 'Minimum duration (months)' })
  minimumDuration: number;

  @ApiPropertyOptional({ example: '2026-03-05' })
  activatedOn?: Date;

  @ApiPropertyOptional({
    example: '2026-03-02',
    description: 'Date when inbound shipment was fully received',
    nullable: true,
  })
  inboundReceived?: Date | null;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether an invoice has been generated for this booking',
  })
  invoiceGenerated?: boolean;

  @ApiPropertyOptional({ enum: BillingCycle, example: BillingCycle.MONTHLY })
  billingCycle?: BillingCycle;

  @ApiPropertyOptional({
    enum: PaymentMethod,
    example: PaymentMethod.CARD,
    nullable: true,
  })
  paymentMethod?: PaymentMethod;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether the booking renews automatically',
  })
  autoRenewal?: boolean;

  @ApiPropertyOptional({ example: 6000, description: 'Monthly cost' })
  monthlyCost?: number;

  @ApiProperty({ example: '2026-02-16T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-02-16T10:00:00.000Z' })
  updatedAt: Date;
}
