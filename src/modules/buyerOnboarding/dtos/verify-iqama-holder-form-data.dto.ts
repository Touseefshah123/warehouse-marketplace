import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VerifyIqamaHolderFormDataDto {
  @ApiProperty({ type: String, example: '1234567890', description: 'Required for IQAMA_HOLDER.' })
  iqamaId: string;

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
