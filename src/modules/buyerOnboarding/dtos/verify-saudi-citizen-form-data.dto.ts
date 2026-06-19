import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VerifySaudiCitizenFormDataDto {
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
