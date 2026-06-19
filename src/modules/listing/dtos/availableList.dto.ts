import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsUUID,
  IsString,
  Max,
  Min,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
export class AvailableListingsDto {
  @ApiPropertyOptional({
    example: '2026-03-01',
    description: 'Filter listings available from this date (ISO format)',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    example: '2026-06-01',
    description: 'Filter listings available until this date (ISO format)',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    example: 50,
    description: 'Only show listings with at least this many remaining pallets',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pallets?: number;

  @ApiPropertyOptional({ example: 1, description: 'Page number' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    example: 10,
    description: 'Items per page (max 100)',
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({ example: 'Riyadh', description: 'Filter by location' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ enum: PreferredStorageType, description: 'Filter by storage type' })
  @IsOptional()
  @IsEnum(PreferredStorageType)
  storageType?: PreferredStorageType;

  @ApiPropertyOptional({ example: 50, description: 'Minimum available pallet capacity' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  capacity?: number;
}
