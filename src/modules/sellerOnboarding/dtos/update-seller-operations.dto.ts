import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSellerOperationsDto {
  @ApiPropertyOptional({ example: '3PL', default: '3PL' })
  @IsOptional()
  @IsString()
  operatorType?: string;

  @ApiPropertyOptional({ example: 5, default: 5, minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  numberOfYearsInOperation?: number;

  @ApiPropertyOptional({ example: 2, default: 2, minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  numberOfFacilities?: number;
}
