import { IsInt, IsString, IsOptional, IsNotEmpty, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PricingDto {
  @ApiProperty({ example: 120 })
  @IsInt()
  @Min(1)
  pricePerPalletePerMonth: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsInt()
  minimumVolumeDiscount?: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsInt()
  volumeDiscountsPercentage?: number;

  @ApiPropertyOptional({ example: 100 })
  @IsOptional()
  @IsInt()
  @Min(1)
  minimumVolume?: number;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsInt()
  @Min(0)
  maximumDurationDiscount?: number;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsInt()
  @Min(0)
  longTermDiscountsPercentage?: number;

  @ApiPropertyOptional({ example: 90 })
  @IsOptional()
  @IsInt()
  @Min(1)
  minimumDuration?: number;
}
