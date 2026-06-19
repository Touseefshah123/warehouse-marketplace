import { Transform } from 'class-transformer';
import {
  Allow,
  IsEnum,
  IsNumberString,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IndividualType } from '../../../constants/enums/individual-type.enum';

export class VerifyUserDto {
  @ApiProperty({
    enum: IndividualType,
    example: IndividualType.SAUDI_CITIZEN,
    description: 'Required legal status used to determine verification flow.',
  })
  @IsEnum(IndividualType)
  legalStatus: IndividualType;

  @ApiPropertyOptional({
    example: '1234567890',
    description: 'Required only when user type is IQAMA_HOLDER.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNumberString()
  iqamaId?: string;

  @ApiPropertyOptional({
    example: 'P123456789',
    description: 'Required only when user type is BUSINESS_VISA.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  passportNumber?: string;

  @ApiPropertyOptional({
    example: '112233445',
    description: 'Required only when user type is BUSINESS_VISA.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNumberString()
  visaNumber?: string;

  @ApiPropertyOptional({
    example: '1234567890',
    description: 'Required only when user type is SAUDI_CITIZEN.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNumberString()
  citizenId?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Required verification document image file.',
  })
  @Allow()
  document: Express.Multer.File[];

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional trade licence image (for business buyer flow).',
  })
  @IsOptional()
  @Allow()
  tradeLicence?: Express.Multer.File[];

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional visa image (for BUSINESS_VISA users).',
  })
  @IsOptional()
  @Allow()
  visaImage?: Express.Multer.File[];
}
