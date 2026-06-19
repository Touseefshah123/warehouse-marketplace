import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VerifyUserFormDataDto {
  @ApiPropertyOptional({
    type: String,
    example: '1234567890',
    default: '1234567890',
    description: 'Required when user type is IQAMA_HOLDER.',
  })
  iqamaId?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'P123456789',
    default: 'P123456789',
    description: 'Required when user type is BUSINESS_VISA.',
  })
  passportNumber?: string;

  @ApiPropertyOptional({
    type: String,
    example: '112233445',
    default: '112233445',
    description: 'Required when user type is BUSINESS_VISA.',
  })
  visaNumber?: string;

  @ApiPropertyOptional({
    type: String,
    example: '1234567890',
    default: '1234567890',
    description: 'Required when user type is SAUDI_CITIZEN.',
  })
  citizenId?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Required verification document image.',
  })
  document: any;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Trade licence image (business buyer only).',
  })
  tradeLicence?: any;
}

