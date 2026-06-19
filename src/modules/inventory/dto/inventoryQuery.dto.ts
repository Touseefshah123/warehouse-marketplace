import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { InventoryStatus } from '../../../constants/enums/services.enum';

export class InventoryQueryDto {
  @ApiPropertyOptional({ example: 1, default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 10, default: 10, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    enum: InventoryStatus,
    example: InventoryStatus.EXPIRED,
  })
  @IsOptional()
  @IsEnum(InventoryStatus)
  status?: InventoryStatus;

  @ApiPropertyOptional({
    example: '2026-05-01',
    description: 'Filter inventory starting from booking end date',
  })
  @IsOptional()
  @Type(() => Date)
  startDate?: Date;

  @ApiPropertyOptional({
    enum: ['buyer', 'seller'],
    example: 'buyer',
    description: 'Context for the request — buyer (default) or seller',
  })
  @IsOptional()
  @IsIn(['buyer', 'seller'])
  userType?: 'buyer' | 'seller';
}
