import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { HandlingStatus, HandlingType, InventoryStatus } from '../../../../constants/enums/services.enum';
import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';

export class InventoryStorageInfoDto {
  @ApiProperty({ example: 'Riyadh, Industrial Zone' })
  warehouseLocation: string;

  @ApiPropertyOptional({ enum: PreferredStorageType, example: PreferredStorageType.DRY_AMBIENT })
  storageType: PreferredStorageType | null;

  @ApiPropertyOptional({ example: 'A3' })
  zone: string | null;

  @ApiPropertyOptional({ example: 'R-12-B' })
  rackPosition: string | null;
}

export class InventoryBatchComplianceDto {
  @ApiPropertyOptional({ example: 'B-102' })
  batchNumber: string | null;

  @ApiProperty({ example: '2027-01-01', description: 'Expiry date or NOT_APPLICABLE for non-perishable items' })
  expiryDate: Date | 'NOT_APPLICABLE';

  @ApiPropertyOptional({ example: 'Handle with care', nullable: true })
  specialHandling: string | null;

  @ApiProperty({ example: '2026-02-02T00:00:00.000Z' })
  lastInventoryUpdate: Date;
}

export class InventorySummaryDto {
  @ApiPropertyOptional({ example: 'Consumer Goods A', nullable: true })
  sku: string | null;

  @ApiProperty({ example: 'Riyadh North Facility' })
  warehouse: string;

  @ApiPropertyOptional({ enum: PreferredStorageType, example: PreferredStorageType.DRY_AMBIENT })
  storageType: PreferredStorageType | null;

  @ApiProperty({ enum: InventoryStatus, example: InventoryStatus.NORMAL })
  status: InventoryStatus;
}

export class InventoryQuickStatsDto {
  @ApiPropertyOptional({ example: 420, nullable: true })
  quantity: number | null;

  @ApiPropertyOptional({ example: 'B-102', nullable: true })
  batchNumber: string | null;

  @ApiProperty({ example: '2027-01-01', description: 'Expiry date or NOT_APPLICABLE for non-perishable items' })
  expiryDate: Date | 'NOT_APPLICABLE';
}

export class InventoryDetailResponseDto {
  @ApiProperty({ example: 'c50fb434-f3a5-4a31-a4aa-a88048c8fb0d' })
  id: string;

  @ApiProperty({ example: '6f884f86-a992-44da-b471-597b3c5deb72' })
  bookingId: string;

  @ApiProperty({ type: InventoryStorageInfoDto })
  storageInfo: InventoryStorageInfoDto;

  @ApiProperty({ type: InventoryBatchComplianceDto })
  batchCompliance: InventoryBatchComplianceDto;

  @ApiProperty({ type: InventorySummaryDto })
  summary: InventorySummaryDto;

  @ApiProperty({ type: InventoryQuickStatsDto })
  quickStats: InventoryQuickStatsDto;
}

export class InventoryMovementDto {
  @ApiPropertyOptional({ example: 'IN-2026-021', nullable: true })
  referenceNumber: string | null;

  @ApiProperty({ example: '2026-02-02T00:00:00.000Z' })
  date: Date;

  @ApiPropertyOptional({ enum: HandlingType, example: HandlingType.INBOUND })
  type: HandlingType | null;

  @ApiPropertyOptional({ example: 120, nullable: true })
  quantity: number | null;

  @ApiPropertyOptional({ enum: HandlingStatus, example: HandlingStatus.RECIEVED })
  status: HandlingStatus | null;
}

export class InventoryMovementsResponseDto {
  @ApiProperty({ example: '6f884f86-a992-44da-b471-597b3c5deb72' })
  bookingId: string;

  @ApiProperty({ example: 25 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 3 })
  totalPages: number;

  @ApiProperty({ type: [InventoryMovementDto] })
  movements: InventoryMovementDto[];
}
