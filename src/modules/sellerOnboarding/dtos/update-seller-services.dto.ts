import { ArrayNotEmpty, IsArray, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Services } from '../../../constants/enums/services.enum';

export class UpdateSellerServicesDto {
  @ApiProperty({
    type: [String],
    enum: Services,
    example: [Services.PACKING],
    default: [Services.PACKING],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(Services, { each: true })
  services: Services[];
}
