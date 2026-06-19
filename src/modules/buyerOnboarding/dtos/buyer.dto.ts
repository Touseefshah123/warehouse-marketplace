import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BuyerTypes } from '../../../constants/enums/buyer-types.enum';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';

export class CreateBuyerDto {
  @ApiProperty({
    enum: BuyerTypes,
    example: BuyerTypes.INDIVIDUAL,
    default: BuyerTypes.INDIVIDUAL,
  })
  @IsEnum(BuyerTypes)
  type: BuyerTypes;

  @ApiPropertyOptional({
    enum: PreferredStorageType,
    example: PreferredStorageType.DRY_AMBIENT,
    default: PreferredStorageType.DRY_AMBIENT,
  })
  @IsOptional()
  @IsEnum(PreferredStorageType)
  preferredStorageType?: PreferredStorageType;

  @ApiPropertyOptional({
    example: 25,
    default: 25,
    minimum: 0,
    description: 'Preferred search range in kilometers.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  preferredSearchRange?: number;

  @ApiPropertyOptional({ example: 'New York', default: 'New York' })
  @IsOptional()
  @IsString()
  preferredCity?: string;
}
