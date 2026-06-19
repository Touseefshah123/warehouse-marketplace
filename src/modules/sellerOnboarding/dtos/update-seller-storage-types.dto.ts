import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';

export class UpdateSellerStorageTypesDto {
  @ApiProperty({
    enum: PreferredStorageType,
    example: PreferredStorageType.COOL,
  })
  @IsEnum(PreferredStorageType)
  storageType: PreferredStorageType;
}
