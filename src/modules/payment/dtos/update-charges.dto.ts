import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  Min,
  Max,
  IsInt,
} from 'class-validator';

export class UpdateChargesDto {
  @ApiPropertyOptional({
    example: 0.1,
    description: 'Buyer commission rate (e.g. 0.10 = 10%)',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  buyerCommissionRate?: number;

  @ApiPropertyOptional({
    example: 0.3,
    description: 'Warehouse commission rate (e.g. 0.30 = 30%)',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  warehouseCommissionRate?: number;

  @ApiPropertyOptional({
    example: 50,
    description: 'Late fee charged per billing cycle after grace period (SAR)',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  lateFeePerCycle?: number;

  @ApiPropertyOptional({
    example: 3,
    description: 'Grace days after due date before late fee is applied',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  graceDays?: number;

  @ApiPropertyOptional({
    example: 3,
    description: 'Number of missed payments before booking is auto-cancelled',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  autoCancelAfterMissed?: number;

  @ApiPropertyOptional({
    example: 3,
    description: 'Days after period start before invoice becomes overdue',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  paymentDueDays?: number;
}
