import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UtilizationStorageResponseDto {
  @ApiProperty({ example: 'uuid-seller-id' })
  id: string;

  @ApiProperty({ example: 'uuid-seller-id' })
  sellerId: string;

  @ApiPropertyOptional({ example: 40, description: 'Used dry/ambient storage pallets' })
  dryAmbientStorage?: number;

  @ApiPropertyOptional({ example: 20, description: 'Used air-conditioned storage pallets' })
  airConditionedStorage?: number;

  @ApiPropertyOptional({ example: 15, description: 'Used cool storage pallets' })
  coolStorage?: number;

  @ApiPropertyOptional({ example: 10, description: 'Used frozen storage pallets' })
  frozenStorage?: number;

  @ApiProperty({ example: 100, description: 'Total dry/ambient storage capacity' })
  dryAmbientTotal: number;

  @ApiProperty({ example: 40, description: 'Dry/ambient storage utilization percentage' })
  dryAmbientPercentage: number;

  @ApiProperty({ example: 80, description: 'Total air-conditioned storage capacity' })
  airConditionedTotal: number;

  @ApiProperty({ example: 25, description: 'Air-conditioned storage utilization percentage' })
  airConditionedPercentage: number;

  @ApiProperty({ example: 60, description: 'Total cool storage capacity' })
  coolTotal: number;

  @ApiProperty({ example: 25, description: 'Cool storage utilization percentage' })
  coolPercentage: number;

  @ApiProperty({ example: 50, description: 'Total frozen storage capacity' })
  frozenTotal: number;

  @ApiProperty({ example: 20, description: 'Frozen storage utilization percentage' })
  frozenPercentage: number;
}
