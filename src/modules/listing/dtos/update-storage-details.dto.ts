import { IsEnum, IsBoolean, IsInt, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import { PalletTypes } from '../../../constants/enums/pallet-types.enum';
import { PalletUnits } from '../../../constants/enums/pallet-units.enum';

export class StorageDetailsDto {
  @ApiProperty({
    enum: PreferredStorageType,
    example: PreferredStorageType.COOL,
  })
  @IsEnum(PreferredStorageType)
  storageType: PreferredStorageType;

  @ApiProperty({ enum: PalletUnits, example: PalletUnits.CUBIC_METER })
  @IsEnum(PalletUnits)
  palletUnit: PalletUnits;

  @ApiProperty({ enum: PalletTypes, example: PalletTypes.EURO })
  @IsEnum(PalletTypes)
  palletType: PalletTypes;

  @ApiProperty({ example: 180 })
  @IsInt()
  @Min(1)
  maxPalletHeight: number;

  @ApiPropertyOptional({
    example: -18,
    description: 'Minimum temperature in Centigrade (for cold storage)',
  })
  @IsOptional()
  @IsInt()
  minimumTemperature?: number;

  @ApiPropertyOptional({
    example: -18,
    description: 'Maximum temperature in Centigrade (for cold storage)',
  })
  @IsOptional()
  @IsInt()
  maximumTemperature?: number;

  @ApiProperty({ example: true })
  @IsBoolean()
  allowedGeneralGoods: boolean;

  @ApiProperty({ example: false })
  @IsBoolean()
  allowedHazardousMaterial: boolean;
}
