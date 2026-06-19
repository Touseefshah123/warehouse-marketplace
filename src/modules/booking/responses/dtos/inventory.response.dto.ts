import { ApiProperty } from '@nestjs/swagger';
import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';

export class InventoryItemDto {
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
    description: 'Booking end date (expiry)',
  })
  expiry: Date;

  @ApiProperty({
    example: 'ACTIVE',
    enum: ['ACTIVE', 'ENDING_SOON'],
    description: 'ENDING_SOON if expiry within 30 days',
  })
  status: string;
}

export class InventoryListResponseDto {
  @ApiProperty({ example: 25 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 3 })
  totalPages: number;

  @ApiProperty({ type: [InventoryItemDto] })
  items: InventoryItemDto[];
}
