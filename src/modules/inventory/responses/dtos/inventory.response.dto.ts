import { ApiProperty } from '@nestjs/swagger';
import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';
import {
  HandlingType,
  InventoryStatus,
} from '../../../../constants/enums/services.enum';

export class InventoryItemResponseDto {
  @ApiProperty({
    example: '2f0f593c-5bae-fac2-598a-4cde1f600001',
    description: 'Inventory record UUID for fetching inventory details by ID',
  })
  id: string;

  @ApiProperty({
    example: '29bb2b0b-f6b2-426e-a82e-65970d4a6e41',
    description: 'Booking UUID that this inventory record belongs to',
  })
  bookingId: string;

  @ApiProperty({
    enum: HandlingType,
    nullable: true,
    example: HandlingType.INBOUND,
    description: 'Inventory handling direction for this record',
  })
  handlingType: HandlingType | null;

  @ApiProperty({ example: 'SKU-001', description: 'SKU reference number' })
  sku: string;

  @ApiProperty({ example: 'Consumer Goods', description: 'Inventory category' })
  category: string;

  @ApiProperty({
    example: 'Riyadh North Facility',
    description: 'Warehouse location',
  })
  warehouse: string;

  @ApiProperty({
    enum: PreferredStorageType,
    example: PreferredStorageType.DRY_AMBIENT,
  })
  storageType: PreferredStorageType;

  @ApiProperty({ example: 420, description: 'Number of pallets' })
  quantity: number;

  @ApiProperty({
    example: '2026-12-31',
    description:
      'Product expiry date when available, or NOT_APPLICABLE for non-perishable items without an expiry date.',
  })
  expiry: Date | 'NOT_APPLICABLE';

  @ApiProperty({
    enum: InventoryStatus,
    example: InventoryStatus.NORMAL,
    description:
      'Inventory freshness status derived from expiry date. Items without expiry date are returned as NORMAL.',
  })
  status: InventoryStatus;
}

export class BusinessInventoryBookingDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @ApiProperty({ example: 'Central Hub' })
  warehouse: string;

  @ApiProperty({ example: 'Dubai' })
  location: string;

  @ApiProperty({ enum: PreferredStorageType, example: PreferredStorageType.DRY_AMBIENT })
  storageType: PreferredStorageType;

  @ApiProperty({ example: 20 })
  pallets: number;

  @ApiProperty({ example: '2026-02-01' })
  startDate: Date;

  @ApiProperty({ example: '2026-02-28' })
  endDate: Date;

  @ApiProperty({ example: 'Active', enum: ['Active', 'Inactive'] })
  status: 'Active' | 'Inactive';
}

export class InventoryByGroupDto {
  @ApiProperty({ example: 'Dubai' })
  label: string;

  @ApiProperty({ example: 40 })
  pallets: number;

  @ApiProperty({ example: 43 })
  percentage: number;
}

export class BusinessInventoryOverviewResponseDto {
  @ApiProperty({ type: [BusinessInventoryBookingDto] })
  bookings: BusinessInventoryBookingDto[];

  @ApiProperty({ type: [InventoryByGroupDto] })
  inventoryByLocation: InventoryByGroupDto[];

  @ApiProperty({ type: [InventoryByGroupDto] })
  inventoryByStorageType: InventoryByGroupDto[];
}

export class InventoryListResponseDto {
  @ApiProperty({ example: 25 })
  total: number;

  @ApiProperty({ example: 1240 })
  totalUnitsStored: number;

  @ApiProperty({ example: 3 })
  totalWarehouses: number;

  @ApiProperty({
    example: 4,
    description:
      'Count of distinct batch numbers whose expiry date falls within the near-expiry window.',
  })
  expiringBatchesCount: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 3 })
  totalPages: number;

  @ApiProperty({ type: [InventoryItemResponseDto] })
  items: InventoryItemResponseDto[];
}
