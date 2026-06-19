import { Transform } from 'class-transformer';
import { IsEnum, IsNumberString, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IndividualType } from '../../../constants/enums/individual-type.enum';

export class VerifySellerDto {
  @ApiProperty({
    enum: IndividualType,
    example: IndividualType.SAUDI_CITIZEN,
    description: 'Required legal status used to determine verification flow.',
  })
  @IsEnum(IndividualType)
  legalStatus: IndividualType;

  @ApiPropertyOptional({
    example: '1234567890',
    default: '1234567890',
    description: 'Required when user type is IQAMA_HOLDER.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNumberString()
  iqamaId?: string;

  @ApiPropertyOptional({
    example: 'P123456789',
    default: 'P123456789',
    description: 'Required when user type is BUSINESS_VISA.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  passportNumber?: string;

  @IsOptional()
  @ApiPropertyOptional({
    example: '112233445',
    default: '112233445',
    description: 'Required when user type is citizen.',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNumberString()
  citizenId?: string;

  @ApiPropertyOptional({
    example: '112233445',
    default: '112233445',
    description: 'Required when user type is BUSINESS_VISA.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNumberString()
  visaNumber?: string;
}
