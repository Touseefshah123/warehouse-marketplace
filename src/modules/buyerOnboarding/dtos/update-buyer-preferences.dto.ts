import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';

export class UpdateBuyerPreferencesDto {
  @ApiPropertyOptional({
    enum: PreferredStorageType,
    example: PreferredStorageType.DRY_AMBIENT,
    default: PreferredStorageType.DRY_AMBIENT,
  })
  @IsOptional()
  @IsEnum(PreferredStorageType)
  preferredStorageType?: PreferredStorageType;

  @ApiPropertyOptional({
    example: 20,
    default: 20,
    minimum: 0,
    description: 'Preferred search range in kilometers.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  preferredSearchRange?: number;

  @ApiPropertyOptional({ example: 'Riyadh', default: 'Riyadh' })
  @IsOptional()
  @IsString()
  preferredCity?: string;
}
