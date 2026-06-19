import { IsArray, IsEnum, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import { Services } from '../../../constants/enums/services.enum';

export class UpdateSellerOperationCapabilitiesDto {
  @ApiPropertyOptional({
    enum: PreferredStorageType,
    isArray: true,
    example: [PreferredStorageType.COOL],
  })
  @IsOptional()
  @IsArray()
  @IsEnum(PreferredStorageType, { each: true })
  storageTypes?: PreferredStorageType[];

  @ApiPropertyOptional({
    enum: Services,
    isArray: true,
    example: [Services.PACKING],
  })
  @IsOptional()
  @IsArray()
  @IsEnum(Services, { each: true })
  services?: Services[];
}
