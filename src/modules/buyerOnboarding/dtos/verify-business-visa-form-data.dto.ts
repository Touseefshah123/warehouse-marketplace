import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VerifyBusinessVisaFormDataDto {
  @ApiProperty({ type: String, example: 'P123456789', description: 'Required for BUSINESS_VISA.' })
  passportNumber: string;

  @ApiProperty({ type: String, example: '112233445', description: 'Required for BUSINESS_VISA.' })
  visaNumber: string;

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
